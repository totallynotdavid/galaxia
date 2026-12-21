import { categories } from "../categories.ts";

const groups = [
  { id: "explorar", label: "Explorar" },
  { id: "recursos", label: "Recursos" },
] as const;

export function Rail({ current, base }: { current: string; base: string }) {
  return (
    <aside className="rail">
      <a className="rail-logo" href={base} aria-label="Galaxia">
        <svg viewBox="0 0 28 28" width="28" height="28" aria-hidden="true">
          <circle cx="14" cy="14" r="14" fill="currentColor" />
          <circle cx="14" cy="14" r="5" fill="#fff" />
        </svg>
      </a>
      <nav className="rail-nav">
        {groups.map((group) => (
          <section key={group.id} className="rail-group">
            <div className="rail-label">{group.label}</div>
            {categories
              .filter((category) => category.group === group.id)
              .map((category) => (
                <a
                  key={category.slug}
                  className={
                    category.slug === current ? "rail-link active" : "rail-link"
                  }
                  href={`${base}${category.slug}`}
                >
                  {category.title}
                </a>
              ))}
          </section>
        ))}
      </nav>
      <footer className="rail-footer">
        <span>© 2026</span>
        <a href="https://github.com/totallynotdavid/urls">GitHub</a>
      </footer>
    </aside>
  );
}
