import type { MouseEvent } from "react";
import { sections } from "../data/sections.ts";
import { followLink } from "../location.ts";
import "./RailLinks.css";

const base = import.meta.env.BASE_URL;

const groups = [
  { id: "explorar", label: "Explorar" },
  { id: "recursos", label: "Recursos" },
] as const;

type Props = { current: string; onFollow?: () => void };

export function RailLinks({ current, onFollow }: Props) {
  function follow(event: MouseEvent<HTMLAnchorElement>) {
    onFollow?.();
    followLink(event);
  }

  return (
    <nav className="rail-nav" aria-label="Secciones">
      {groups.map((group) => (
        <section key={group.id} className="rail-group">
          <div className="rail-label">{group.label}</div>
          {sections
            .filter((category) => category.group === group.id)
            .map((category) => (
              <a
                key={category.slug}
                className="rail-link"
                href={`${base}${category.slug}/`}
                onClick={follow}
                aria-current={category.slug === current ? "page" : undefined}
              >
                {category.title}
              </a>
            ))}
        </section>
      ))}
    </nav>
  );
}
