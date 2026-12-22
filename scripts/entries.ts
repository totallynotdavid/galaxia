import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import type { Entry } from "../src/types.ts";

const file = fileURLToPath(
  new URL("../src/data/entries.json", import.meta.url),
);

export async function readEntries(): Promise<Entry[]> {
  return JSON.parse(await readFile(file, "utf8"));
}

/** Keeps the list in date order, oldest first, so a new link lands at the end. */
export async function writeEntries(entries: Entry[]) {
  const sorted = entries.toSorted((a, b) => a.added.localeCompare(b.added));
  await writeFile(file, `${JSON.stringify(sorted, null, 2)}\n`);
}

/** What two spellings of one address share. A fragment can be its own link. */
export function addressKey(url: string) {
  const { hostname, pathname, search, hash } = new URL(url);
  const query = new URLSearchParams(
    [...new URLSearchParams(search)].filter(
      ([name]) => !name.startsWith("utm_"),
    ),
  );
  return [
    hostname.replace(/^www\./, ""),
    pathname.replace(/\/$/, ""),
    query.size > 0 ? `?${query}` : "",
    hash,
  ].join("");
}
