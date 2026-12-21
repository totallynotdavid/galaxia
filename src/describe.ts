import type { Entry } from "./types.ts";

const archive = /^https:\/\/web\.archive\.org\/web\/\d+\w*\/(.+)$/;

/** Host of the live site, looking through a Wayback Machine link. */
function liveHost(url: string) {
  const target = archive.exec(url)?.[1] ?? url;
  try {
    return new URL(target).hostname.replace(/^www\./, "");
  } catch {
    return target;
  }
}

export function isArchived(entry: Entry) {
  return archive.test(entry.url);
}

/** The curated note, or the site host when the entry has none. */
export function describe(entry: Entry) {
  const host = liveHost(entry.url);
  if (entry.note) return entry.note;
  return isArchived(entry) ? `${host} · copia archivada` : host;
}
