import type { Category, Entry } from "../types.ts";
import { Latest } from "./Latest.tsx";
import { Library, LibraryList } from "./Library.tsx";
import { Masonry } from "./Masonry.tsx";
import "./Results.css";

const plural = new Intl.PluralRules("es");

function count(total: number) {
  return `${total} ${plural.select(total) === "one" ? "resultado" : "resultados"}`;
}

/** What a search found: first in the current view, then in the other sections. */
export function Results({
  category,
  query,
  sub,
  here,
  elsewhere,
  onClear,
}: {
  category: Category;
  query: string;
  /** The active filter. */
  sub: string | null;
  here: Entry[];
  elsewhere: Entry[];
  onClear: () => void;
}) {
  const library = category.group === "recursos";
  if (!query)
    return library ? (
      <Library entries={here} subs={category.subs} />
    ) : (
      <Masonry entries={here} lead={<Latest />} />
    );

  const List = library ? LibraryList : Masonry;

  const total = here.length + elsewhere.length;
  return (
    <>
      <p className="visually-hidden" role="status">
        {count(total)}
      </p>
      {total === 0 ? (
        <div className="no-results">
          <p className="no-results-title">Nada coincide con «{query}»</p>
          <p className="no-results-text">
            Buscamos en todas las secciones. Prueba con menos palabras.
          </p>
          <button type="button" className="no-results-clear" onClick={onClear}>
            Borrar búsqueda
          </button>
        </div>
      ) : null}
      {here.length > 0 ? (
        <section className="results">
          <h2 className="results-title">
            {sub ?? category.title}{" "}
            <span className="results-count">{here.length}</span>
          </h2>
          <List entries={here} />
        </section>
      ) : null}
      {elsewhere.length > 0 ? (
        <section className="results">
          <h2 className="results-title">
            Otras secciones{" "}
            <span className="results-count">{elsewhere.length}</span>
          </h2>
          <List entries={elsewhere} />
        </section>
      ) : null}
    </>
  );
}
