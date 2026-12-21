import { entries } from "../data/entries.ts";
import { describe } from "../describe.ts";
import "./Latest.css";

const newest = entries
  .toSorted((a, b) => b.added.localeCompare(a.added))
  .slice(0, 5);

export function Latest() {
  if (newest.length === 0) return null;
  return (
    <section className="latest" aria-label="Últimos añadidos">
      <h2 className="latest-title">Últimos añadidos</h2>
      {newest.map((entry) => (
        <a
          key={entry.id}
          className="latest-item"
          href={entry.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          <span className="latest-name">{entry.name}</span>
          <span className="latest-note">{describe(entry)}</span>
        </a>
      ))}
    </section>
  );
}
