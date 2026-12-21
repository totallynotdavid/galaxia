import { lookup } from "node:dns/promises";
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import type { Entry, LinkProblem, LinkReport } from "../src/types.ts";

const concurrency = 32;
const timeout = 12_000;

const data = (name: string) =>
  fileURLToPath(new URL(`../src/data/${name}`, import.meta.url));
const readJson = async (name: string) =>
  JSON.parse(await readFile(data(name), "utf8"));

const entries: Entry[] = (
  await Promise.all(["entries.json", "entries-import.json"].map(readJson))
).flat();

// The Internet Archive bans a client that opens many copies at once, and an
// onion address resolves only inside Tor.
const links = entries.filter(({ url }) => {
  const { hostname } = new URL(url);
  return hostname !== "web.archive.org" && !hostname.endsWith(".onion");
});

const forSale =
  /domain (?:name )?(?:is|may be) for sale|is parked free|buy this domain|location\.href="\/lander"/i;

/** Compares the last two labels, so a move between subdomains is the same site. */
const site = (url: string) =>
  new URL(url).hostname.split(".").slice(-2).join(".");

const signIn = /log-?in|sign-?in|oauth/i;

/** A closed or taken-over domain often sends its visitors to another site. */
function fromRedirect(from: string, to: string): Finding | null {
  if (site(from) === site(to) || signIn.test(to)) return null;
  return doubtful(`Lleva a otro sitio (${new URL(to).hostname})`);
}

/** A live site can offer its domain too; a parked page holds little else. */
function isParked(html: string) {
  const text = html
    .replace(/<(script|style)\b.*?<\/\1>/gis, "")
    .replace(/<[^>]+>|\s+/g, " ");
  return text.length < 1500 && forSale.test(html);
}

const headers = {
  "user-agent":
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36",
  accept: "text/html,application/xhtml+xml,*/*;q=0.8",
  "accept-language": "es,en;q=0.8",
};

type Finding = Pick<LinkProblem, "state" | "reason">;

const dead = (reason: string): Finding => ({ state: "dead", reason });
const doubtful = (reason: string): Finding => ({ state: "doubtful", reason });

function fromStatus(status: number): Finding | null {
  if (status === 404) return dead("La página no existe (404)");
  if (status === 410) return dead("La página fue retirada (410)");
  if (status >= 500) return doubtful(`Error del servidor (${status})`);
  // 401, 403 and 429 mean the site answers but refuses a script.
  return null;
}

function fromError(error: unknown): Finding {
  const { name, code, message } = error as Error & { code?: string };
  const detail = `${name} ${code} ${message}`;
  if (/timeout|timed out/i.test(detail))
    return doubtful("No respondió a tiempo");
  if (/cert|tls|ssl/i.test(detail)) return doubtful("Certificado no válido");
  if (/redirect/i.test(detail)) return doubtful("Redirige sin fin");
  return doubtful("No acepta la conexión");
}

async function probe(url: string): Promise<Finding | null> {
  try {
    await lookup(new URL(url).hostname);
  } catch (error) {
    return /NOTFOUND/.test((error as { code?: string }).code ?? "")
      ? dead("El dominio ya no existe")
      : doubtful("El dominio no responde");
  }
  try {
    const response = await fetch(url, {
      headers,
      signal: AbortSignal.timeout(timeout),
    });
    const finding =
      fromStatus(response.status) ?? fromRedirect(url, response.url);
    const isHtml = response.headers.get("content-type")?.includes("html");
    if (finding || !isHtml) {
      await response.body?.cancel();
      return finding;
    }
    return isParked(await response.text())
      ? dead("El dominio está en venta")
      : null;
  } catch (error) {
    return fromError(error);
  }
}

async function each<T>(items: T[], work: (item: T) => Promise<void>) {
  const queue = items.values();
  const worker = async (): Promise<void> => {
    const next = queue.next();
    if (next.done) return;
    await work(next.value);
    return worker();
  };
  await Promise.all(Array.from({ length: concurrency }, worker));
}

const first = new Map<string, Finding>();
await each(links, async ({ id, url }) => {
  const finding = await probe(url);
  if (finding) first.set(id, finding);
});

if (first.size > links.length / 3) {
  throw new Error(
    `${first.size} of ${links.length} links failed. The network is the likelier cause; nothing was written.`,
  );
}

// A link counts as a problem only when it fails twice.
const problems: LinkProblem[] = [];
await each(
  links.filter(({ id }) => first.has(id)),
  async ({ id, url }) => {
    const again = await probe(url);
    if (!again) return;
    const agreed = first.get(id)?.state === again.state;
    problems.push({
      id,
      url,
      state: agreed ? again.state : "doubtful",
      reason: again.reason,
    });
  },
);

const report: LinkReport = {
  checked: new Date().toISOString().slice(0, 10),
  problems: problems.toSorted((a, b) => a.id.localeCompare(b.id)),
};
await writeFile(data("links.json"), `${JSON.stringify(report, null, 2)}\n`);

const count = (state: LinkProblem["state"]) =>
  problems.filter((problem) => problem.state === state).length;
console.log(
  `${links.length} links checked: ${count("dead")} dead, ${count("doubtful")} doubtful.`,
);
