import { useState } from "react";
import { sections } from "../data/sections.ts";
import { followLink } from "../location.ts";
import "./Rail.css";

const base = import.meta.env.BASE_URL;

const groups = [
  { id: "explorar", label: "Explorar" },
  { id: "recursos", label: "Recursos" },
] as const;

export function Rail({ current }: { current: string }) {
  const [open, setOpen] = useState(false);
  return (
    <aside className="rail">
      <div className="rail-top">
        <a
          className="rail-logo"
          href={base}
          aria-label="Galaxia"
          onClick={followLink}
        >
          <svg viewBox="0 0 28 28" width="28" height="28" aria-hidden="true">
            <circle cx="14" cy="14" r="14" fill="currentColor" />
            <circle cx="14" cy="14" r="5" fill="#fff" />
          </svg>
        </a>
        <button
          type="button"
          className="rail-menu"
          aria-expanded={open}
          aria-controls="rail-nav"
          aria-label="Menú"
          onClick={() => setOpen((value) => !value)}
        >
          <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
            <path
              d="M3 6.5h14M3 13.5h14"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>
      <nav id="rail-nav" className="rail-nav" data-open={open}>
        {groups.map((group) => (
          <section key={group.id} className="rail-group">
            <div className="rail-label">{group.label}</div>
            {sections
              .filter((category) => category.group === group.id)
              .map((category) => (
                <a
                  key={category.slug}
                  className={
                    category.slug === current ? "rail-link active" : "rail-link"
                  }
                  href={`${base}${category.slug}/`}
                  onClick={(event) => {
                    setOpen(false);
                    followLink(event);
                  }}
                  aria-current={category.slug === current ? "page" : undefined}
                >
                  {category.title}
                </a>
              ))}
          </section>
        ))}
      </nav>
      <p className="rail-blurb">
        Una selección diaria de sitios, herramientas y recursos.
      </p>
      <footer className="rail-footer">
        © 2026 <a href="https://github.com/totallynotdavid/urls">GitHub</a>
      </footer>
    </aside>
  );
}
