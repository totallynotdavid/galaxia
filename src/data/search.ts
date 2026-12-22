import type { Entry, Sort } from "../types.ts";
import { listed } from "./review.ts";

const sorters: Record<Sort, (a: Entry, b: Entry) => number> = {
  recent: (a, b) => b.added.localeCompare(a.added),
  oldest: (a, b) => a.added.localeCompare(b.added),
  name: (a, b) => a.name.localeCompare(b.name, "es"),
};

function normalize(text: string) {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

function matcher(query: string) {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  return (entry: Entry) => {
    const text = normalize(
      `${entry.name} ${entry.note} ${entry.sub ?? ""} ${entry.url} ${entry.lang ? "español" : ""}`,
    );
    return words.every((word) => text.includes(word));
  };
}

/**
 * The entries of a category and, when there is a query, the matches that the
 * category or its filter leaves out.
 */
export function find({
  category,
  sub,
  sort,
  query,
}: {
  category: string;
  sub: string | null;
  sort: Sort;
  query: string;
}) {
  const inView = (entry: Entry) =>
    entry.category === category && (!sub || entry.sub === sub);
  const matches = query ? listed.filter(matcher(query)) : listed;
  const sorted = matches.toSorted(sorters[sort]);
  return {
    here: sorted.filter(inView),
    elsewhere: query ? sorted.filter((entry) => !inView(entry)) : [],
  };
}
