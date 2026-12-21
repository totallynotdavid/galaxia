import { type KeyboardEvent, useEffect, useId, useRef, useState } from "react";
import type { Sort } from "../types.ts";
import "./SortMenu.css";

const labels: Record<Sort, string> = {
  recent: "Más recientes",
  oldest: "Más antiguos",
  name: "A–Z",
};
const options = Object.keys(labels) as Sort[];

export function SortMenu({
  value,
  onChange,
}: {
  value: Sort;
  onChange: (value: Sort) => void;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const items = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (!open) return;
    items.current[options.indexOf(value)]?.focus({ preventScroll: true });
    const closeOutside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [open, value]);

  function close() {
    trigger.current?.focus({ preventScroll: true });
    setOpen(false);
  }

  function onMenuKey(event: KeyboardEvent) {
    const at = items.current.indexOf(
      document.activeElement as HTMLButtonElement,
    );
    const last = options.length - 1;
    const targets: Record<string, number> = {
      ArrowDown: at === last ? 0 : at + 1,
      ArrowUp: at <= 0 ? last : at - 1,
      Home: 0,
      End: last,
    };
    const target = targets[event.key];
    if (target !== undefined) {
      event.preventDefault();
      items.current[target]?.focus({ preventScroll: true });
    } else if (event.key === "Escape") close();
    else if (event.key === "Tab") setOpen(false);
  }

  return (
    <div className="sort" ref={root}>
      <button
        ref={trigger}
        type="button"
        className="sort-trigger"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
        onKeyDown={(event) => {
          if (event.key !== "ArrowDown") return;
          event.preventDefault();
          setOpen(true);
        }}
      >
        <span className="visually-hidden">Orden: </span>
        {labels[value]}
        <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
          <path d="M3 4.75 6 7.75l3-3" />
        </svg>
      </button>
      <div
        id={id}
        className="sort-menu"
        role="menu"
        aria-label="Orden"
        data-open={open}
        onKeyDown={onMenuKey}
      >
        {options.map((option, index) => (
          <button
            key={option}
            ref={(node) => {
              items.current[index] = node;
            }}
            type="button"
            className="sort-option"
            role="menuitemradio"
            aria-checked={option === value}
            tabIndex={-1}
            onClick={() => {
              onChange(option);
              close();
            }}
          >
            {labels[option]}
            <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
              <path d="m2.5 6.5 2.5 2.5 4.5-5.5" />
            </svg>
          </button>
        ))}
      </div>
    </div>
  );
}
