import { useDeferredValue, useMemo, useRef } from "react";
import { find } from "../data/search.ts";
import type { Category } from "../types.ts";
import "./FeedPage.css";
import { Pills } from "./Pills.tsx";
import { PlaybackButton } from "./PlaybackButton.tsx";
import { Rail } from "./Rail.tsx";
import { Results } from "./Results.tsx";
import { Search } from "./Search.tsx";
import { SortMenu } from "./SortMenu.tsx";
import { useFilters } from "./useFilters.ts";

export function FeedPage({ category }: { category: Category }) {
  const { sub, sort, query, setSub, setSort, setQuery } = useFilters(category);
  const settled = useDeferredValue(query.trim());
  const { here, elsewhere } = useMemo(
    () => find({ category: category.slug, sub, sort, query: settled }),
    [category.slug, sub, sort, settled],
  );
  const hasClips = [...here, ...elsewhere].some((entry) => entry.video);
  const header = useRef<HTMLElement>(null);

  /** New results start at their top, under the sticky bar. */
  function showFirst() {
    const bottom = header.current?.getBoundingClientRect().bottom ?? 0;
    if (bottom < 0) window.scrollBy(0, bottom);
  }

  return (
    <div className="shell">
      <Rail current={category.slug} />
      <main className="main" id="contenido" tabIndex={-1}>
        <header className="title-row" ref={header}>
          <h1 className="title">{category.title}</h1>
          <p className="subtitle">{category.subtitle}</p>
          <Search value={query} onChange={setQuery} />
        </header>
        <div className="filter-bar">
          <Pills
            subs={category.subs}
            active={sub}
            onSelect={(value) => {
              setSub(value);
              showFirst();
            }}
          />
          {hasClips && <PlaybackButton />}
          <SortMenu
            value={sort}
            onChange={(value) => {
              setSort(value);
              showFirst();
            }}
          />
        </div>
        <Results
          category={category}
          query={settled}
          sub={sub}
          here={here}
          elsewhere={elsewhere}
          onClear={() => setQuery("")}
        />
      </main>
    </div>
  );
}
