import { useId, useRef } from "react";
import "./Search.css";

export function Search({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  return (
    <div className="search" role="search">
      <label className="visually-hidden" htmlFor={id}>
        Buscar en todas las secciones
      </label>
      <input
        ref={input}
        id={id}
        type="search"
        value={value}
        placeholder="Buscar"
        autoComplete="off"
        enterKeyHint="search"
        onChange={(event) => onChange(event.target.value)}
      />
      {value ? (
        <button
          type="button"
          className="search-clear"
          aria-label="Borrar búsqueda"
          onClick={() => {
            onChange("");
            input.current?.focus();
          }}
        >
          <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
            <path d="m3 3 6 6M9 3 3 9" />
          </svg>
        </button>
      ) : null}
    </div>
  );
}
