import type { Entry } from "../types.ts";
import { Latest } from "./Latest.tsx";
import { Masonry } from "./Masonry.tsx";
import "./Results.css";

const plural = new Intl.PluralRules("es");

function count(total: number) {
  return `${total} ${plural.select(total) === "one" ? "resultado" : "resultados"}`;
}

/** What a search found: first in the current view, then in the other sections. */
export function Results({
  query,
  place,
  here,
  elsewhere,
  onClear,
}: {
  query: string;
  /** Name of the current view, as in "Diseño". */
  place: string;
  here: Entry[];
  elsewhere: Entry[];
  onClear: () => void;
}) {
  if (!query) return <Masonry entries={here} lead={<Latest />} />;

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
            {place} <span className="results-count">{here.length}</span>
          </h2>
          <Masonry entries={here} />
        </section>
      ) : null}
      {elsewhere.length > 0 ? (
        <section className="results">
          <h2 className="results-title">
            Otras secciones{" "}
            <span className="results-count">{elsewhere.length}</span>
          </h2>
          <Masonry entries={elsewhere} />
        </section>
      ) : null}
    </>
  );
}
