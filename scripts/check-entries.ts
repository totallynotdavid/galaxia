import { readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { categories } from "../src/categories.ts";
import type { Entry } from "../src/types.ts";
import { addressKey, readEntries } from "./entries.ts";

const publicDirectory = fileURLToPath(new URL("../public", import.meta.url));

const required = ["id", "name", "url", "category", "note", "added"] as const;
const optional = ["sub", "lang", "image", "icon", "video"];
const known = new Set<string>([...required, ...optional]);

const subsOf = new Map(categories.map(({ slug, subs }) => [slug, subs]));

function isDate(text: string) {
  const date = new Date(`${text}T00:00:00Z`);
  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === text
  );
}

function isWebAddress(text: string) {
  return URL.canParse(text) && /^https?:$/.test(new URL(text).protocol);
}

function fieldProblems(entry: Entry): string[] {
  const missing = required.filter((key) => typeof entry[key] !== "string");
  if (missing.length > 0) return [`missing ${missing.join(", ")}`];

  const { id, name, url, category, sub, lang, added } = entry;
  const subs = subsOf.get(category);
  const checks: [boolean, string][] = [
    [/^[a-z0-9-]+$/.test(id), "id takes only a-z, 0-9 and hyphens"],
    [name !== "" && name === name.trim(), "name is empty or has outer spaces"],
    [isWebAddress(url), `url is not a web address: ${url}`],
    [subs !== undefined, `unknown category: ${category}`],
    [
      !subs || sub === undefined || subs.includes(sub),
      `${category} has no sub "${sub}"`,
    ],
    [lang === undefined || lang === "es", `unknown lang: ${lang}`],
    [isDate(added), `added is not a date: ${added}`],
  ];
  const unknown = Object.keys(entry).filter((key) => !known.has(key));
  return [
    ...checks.flatMap(([passes, problem]) => (passes ? [] : [problem])),
    ...unknown.map((key) => `unknown field: ${key}`),
  ];
}

function repeated(entries: Entry[], label: string, key: (e: Entry) => string) {
  return [...Map.groupBy(entries, key).values()]
    .filter((group) => group.length > 1)
    .map((group) => `${group.map(({ id }) => id).join(", ")}: same ${label}`);
}

/** Problems in the entries themselves, without reading their files. */
export function listProblems(entries: Entry[]): string[] {
  const own = entries.flatMap((entry) =>
    fieldProblems(entry).map((problem) => `${entry.id}: ${problem}`),
  );
  if (own.length > 0) return own;
  return [
    ...repeated(entries, "id", ({ id }) => id),
    ...repeated(entries, "address", ({ url }) => addressKey(url)),
  ];
}

const filesOf = ({ image, icon, video }: Entry) =>
  [image?.src, icon, video].filter((file) => file !== undefined);

async function fileProblems(entries: Entry[]): Promise<string[]> {
  const listed = await Promise.all(
    ["img", "icons", "video"].map(async (folder) =>
      (await readdir(path.join(publicDirectory, folder))).map(
        (name) => `${folder}/${name}`,
      ),
    ),
  );
  const present = new Set(listed.flat());
  const used = new Set(entries.flatMap(filesOf));

  const sizes = entries.map(async ({ id, image }) => {
    if (!image || !present.has(image.src)) return [];
    const file = path.join(publicDirectory, image.src);
    const { width, height } = await sharp(file).metadata();
    return width === image.width && height === image.height
      ? []
      : [`${id}: ${image.src} measures ${width}x${height}`];
  });

  return [
    ...entries.flatMap((entry) =>
      filesOf(entry)
        .filter((file) => !present.has(file))
        .map((file) => `${entry.id}: public/${file} does not exist`),
    ),
    ...[...present]
      .filter((file) => !used.has(file))
      .map((file) => `public/${file}: no entry uses it`),
    ...(await Promise.all(sizes)).flat(),
  ];
}

if (import.meta.main) {
  const entries = await readEntries();
  const own = listProblems(entries);
  const problems = own.length > 0 ? own : await fileProblems(entries);
  if (problems.length > 0) {
    console.error(problems.join("\n"));
    process.exit(1);
  }
  console.log(`${entries.length} entries are valid.`);
}
