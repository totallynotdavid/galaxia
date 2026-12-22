import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import sharp from "sharp";
import { isArchived } from "../src/describe.ts";
import type { Entry } from "../src/types.ts";
import { type Browser, openBrowser, type Page } from "./browser.ts";
import { listProblems } from "./check-entries.ts";
import { addressKey, readEntries, writeEntries } from "./entries.ts";

const usage = `bun run add <url> [options]

  --category  slug from src/categories.ts (default: diseno)
  --sub       one of the category's subs
  --note      one line in Spanish on what the link is for
  --name      replaces the name read from the page
  --added     AAAA-MM-DD (default: today)
  --image     file or address of the thumbnail, or "none"`;

const publicDirectory = fileURLToPath(new URL("../public", import.meta.url));
const thumbnailWidth = 640;

/** Leaves out logos and banners, which some sites give as their preview. */
const isPreview = (width: number, height: number) =>
  width >= 400 && width / height >= 1 && width / height <= 2.5;

/** An expected failure, shown without a stack. */
class Refusal extends Error {}

function withoutTracking(address: string) {
  if (!URL.canParse(address)) throw new Refusal(`Not an address: ${address}`);
  const url = new URL(address);
  const tracking = [...url.searchParams.keys()].filter((key) =>
    key.startsWith("utm_"),
  );
  for (const key of tracking) url.searchParams.delete(key);
  return url.href;
}

const simplify = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** The site's name for a home page, the page's own title for the rest. */
function nameOf(url: string, { title, siteName }: Page) {
  const { hostname, pathname } = new URL(url);
  const [, , repository, ...deeper] = pathname.replace(/\/$/, "").split("/");
  if (hostname === "github.com" && repository && deeper.length === 0)
    return repository;
  const parts = title.split(/\s+[|·•–—-]\s+|:\s+/).filter(Boolean);
  if (pathname !== "/") {
    // What follows a bar is the section or the site.
    const [own = title] = title.split(/\s+\|\s+/);
    const last = parts.at(-1) ?? "";
    return own !== last && simplify(last) === simplify(siteName)
      ? own.replace(last, "").replace(/[\s·•–—:-]+$/, "")
      : own;
  }
  const host = simplify(hostname.replace(/^www\./, "")).replaceAll("-", "");
  const inHost = parts.find((part) =>
    host.startsWith(simplify(part).replaceAll("-", "") || "-"),
  );
  return siteName || inHost || parts[0] || "";
}

function freeId(name: string, entries: Entry[]) {
  const taken = new Set(entries.map(({ id }) => id));
  const base = simplify(name) || "enlace";
  let id = base;
  for (let count = 2; taken.has(id); count += 1) id = `${base}-${count}`;
  return id;
}

async function download(address: string) {
  const response = await fetch(address, {
    headers: { "user-agent": "Mozilla/5.0" },
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) throw new Error(`${address}: ${response.status}`);
  const type = response.headers.get("content-type")?.split(";")[0] ?? "";
  return { bytes: new Uint8Array(await response.arrayBuffer()), type };
}

async function toThumbnail(source: Uint8Array) {
  const { data, info } = await sharp(source)
    .resize({ width: thumbnailWidth })
    .flatten({ background: "white" })
    .avif({ quality: 50 })
    .toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height };
}

/** The page's preview image, or nothing when it is missing, broken or tiny. */
async function previewOf({ image }: Page) {
  if (!image) return undefined;
  try {
    const { bytes } = await download(image);
    const { width, height } = await sharp(bytes).metadata();
    return isPreview(width, height) ? bytes : undefined;
  } catch {
    return undefined;
  }
}

async function thumbnailOf(
  page: Page,
  browser: Browser,
  chosen: string | undefined,
) {
  if (chosen === "none") return undefined;
  if (chosen) {
    const bytes = URL.canParse(chosen)
      ? (await download(chosen)).bytes
      : await readFile(chosen);
    return { ...(await toThumbnail(bytes)), from: chosen };
  }
  const preview = await previewOf(page);
  return preview
    ? { ...(await toThumbnail(preview)), from: "the page's preview image" }
    : {
        ...(await toThumbnail(await browser.screenshot())),
        from: "a screenshot",
      };
}

/** The first icon that downloads and draws. */
async function iconOf(page: Page, browser: Browser) {
  for (const address of page.icons) {
    try {
      // oxlint-disable-next-line no-await-in-loop -- later ones are fallbacks
      const { bytes, type } = await download(address);
      // oxlint-disable-next-line no-await-in-loop
      return await browser.convertIcon(bytes, type || "image/x-icon");
    } catch {
      continue;
    }
  }
  return undefined;
}

function refuseInvalid(entries: Entry[], entry: Entry) {
  const problems = listProblems([...entries, entry]);
  if (problems.length > 0) throw new Refusal(problems.join("\n"));
}

function readArguments() {
  const text = { type: "string" } as const;
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      category: { ...text, default: "diseno" },
      sub: text,
      note: { ...text, default: "" },
      name: text,
      added: text,
      image: text,
    },
  });
  const [address] = positionals;
  if (!address || positionals.length > 1) throw new Refusal(usage);
  return { ...values, url: withoutTracking(address) };
}

async function add() {
  const { url, name: chosenName, image, ...options } = readArguments();
  const entries = await readEntries();
  const draft: Entry = {
    id: "nuevo-enlace",
    name: chosenName ?? "Nuevo enlace",
    url,
    category: options.category,
    ...(options.sub && { sub: options.sub }),
    note: options.note,
    added:
      options.added ??
      new Date().toLocaleDateString("sv-SE", { timeZone: "America/Lima" }),
  };
  const site = new URL(url).hostname;
  const repeated = entries.find(
    (entry) => addressKey(entry.url) === addressKey(url),
  );
  if (repeated)
    throw new Refusal(`Already listed as "${repeated.name}" (${repeated.id}).`);
  // Before the slow part, so that a wrong category stops here.
  refuseInvalid(entries, draft);

  const browser = await openBrowser();
  try {
    const page = await browser.read(url).catch((error: unknown) => {
      const [reason] = /net::\w+/.exec(String(error)) ?? [];
      throw reason
        ? new Refusal(`The browser could not open ${url} (${reason}).`)
        : error;
    });
    const refused = page.status >= 400;
    if (refused && !chosenName)
      throw new Refusal(
        `The site answered ${page.status}. Pass --name, and --image for a thumbnail.`,
      );

    const name = chosenName ?? nameOf(url, page);
    if (!name) throw new Refusal("The page has no title. Pass --name.");
    const id = freeId(name, entries);

    // An error page or the archive's own frame would give a wrong picture.
    const readable = !refused && !isArchived(draft);
    const thumbnail =
      readable || image ? await thumbnailOf(page, browser, image) : undefined;
    const icon = readable ? await iconOf(page, browser) : undefined;

    const entry: Entry = {
      ...draft,
      id,
      name,
      ...(readable && page.spanish && { lang: "es" }),
      ...(thumbnail && {
        image: {
          src: `img/${id}.avif`,
          width: thumbnail.width,
          height: thumbnail.height,
        },
      }),
      ...(icon && { icon: `icons/${id}.webp` }),
    };
    refuseInvalid(entries, entry);

    const save = (file: string, data: Buffer) =>
      writeFile(path.join(publicDirectory, file), data);
    if (entry.image && thumbnail) await save(entry.image.src, thumbnail.data);
    if (entry.icon && icon) await save(entry.icon, icon);
    await writeEntries([...entries, entry]);

    console.log(JSON.stringify(entry, null, 2));
    if (entry.image)
      console.log(
        `\nLook at public/${entry.image.src}: it is ${thumbnail?.from}.`,
      );
    if (new URL(page.address).hostname !== site)
      console.log(`\nThe address leads to ${page.address}.`);
    const neighbours = entries.filter(
      (other) => new URL(other.url).hostname === site,
    );
    // More than a few means a host of many projects, such as GitHub.
    if (neighbours.length > 0 && neighbours.length <= 3)
      console.log(
        `\nAlso listed from this site: ${neighbours.map((other) => `${other.name}, ${other.url}`).join("; ")}`,
      );
    if (!entry.note && page.description)
      console.log(
        `\nNo note yet. The site describes itself as:\n${page.description}`,
      );
  } finally {
    browser.close();
  }
}

try {
  await add();
} catch (error) {
  if (!(error instanceof Refusal)) throw error;
  console.error(error.message);
  process.exit(1);
}
