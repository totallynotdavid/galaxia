import { useMemo, useState } from "react";
import { entries } from "../data/entries.ts";
import type { Category, Sort } from "../types.ts";
import "./FeedPage.css";
import { Latest } from "./Latest.tsx";
import { Masonry } from "./Masonry.tsx";
import { Pills } from "./Pills.tsx";
import { Rail } from "./Rail.tsx";
import { Search } from "./Search.tsx";

const base = import.meta.env.BASE_URL;

const sorters: Record<Sort, (a: Entry, b: Entry) => number> = {
  recent: (a, b) => b.added.localeCompare(a.added),
  oldest: (a, b) => a.added.localeCompare(b.added),
  name: (a, b) => a.name.localeCompare(b.name, "es"),
};

const sortLabels: Record<Sort, string> = {
  recent: "Reciente",
  oldest: "Antiguo",
  name: "A–Z",
};

type Entry = (typeof entries)[number];

function normalize(text: string) {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

function haystack(entry: Entry) {
  return normalize(`${entry.name} ${entry.note} ${entry.url}`);
}

export function FeedPage({ category }: { category: Category }) {
  const [sub, setSub] = useState<string | null>(null);
  const [sort, setSort] = useState<Sort>("recent");
  const [query, setQuery] = useState("");
  const items = useMemo(() => {
    const needle = normalize(query.trim());
    return entries
      .filter((entry) => entry.category === category.slug)
      .filter((entry) => !sub || entry.sub === sub)
      .filter((entry) => !needle || haystack(entry).includes(needle))
      .toSorted(sorters[sort]);
  }, [category.slug, sub, sort, query]);

  return (
    <div className="shell">
      <Rail current={category.slug} base={base} />
      <main className="main">
        <header className="title-row">
          <h1 className="title">{category.title}</h1>
          <p className="subtitle">{category.subtitle}</p>
          <Search value={query} onChange={setQuery} />
        </header>
        <div className="filter-bar">
          <Pills subs={category.subs} active={sub} onSelect={setSub} />
          <label className="sort">
            <span className="visually-hidden">Orden</span>
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value as Sort)}
            >
              {(Object.keys(sortLabels) as Sort[]).map((key) => (
                <option key={key} value={key}>
                  {sortLabels[key]}
                </option>
              ))}
            </select>
          </label>
        </div>
        {items.length === 0 ? (
          <p className="empty">Sin resultados para «{query.trim()}».</p>
        ) : (
          <Masonry entries={items} lead={<Latest />} />
        )}
      </main>
    </div>
  );
}
