import { useMemo, useState } from "react";
import { entries } from "../data/entries.ts";
import type { Category, Sort } from "../types.ts";
import "./FeedPage.css";
import { Latest } from "./Latest.tsx";
import { Masonry } from "./Masonry.tsx";
import { Pills } from "./Pills.tsx";
import { Rail } from "./Rail.tsx";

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

export function FeedPage({ category }: { category: Category }) {
  const [sub, setSub] = useState<string | null>(null);
  const [sort, setSort] = useState<Sort>("recent");
  const items = useMemo(
    () =>
      entries
        .filter((entry) => entry.category === category.slug)
        .filter((entry) => !sub || entry.sub === sub)
        .toSorted(sorters[sort]),
    [category.slug, sub, sort],
  );

  return (
    <div className="shell">
      <Rail current={category.slug} base={base} />
      <main className="main">
        <header className="title-row">
          <h1 className="title">{category.title}</h1>
          <p className="subtitle">{category.subtitle}</p>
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
        <Masonry entries={items} lead={<Latest />} />
      </main>
    </div>
  );
}
