import { followLink } from "../location.ts";
import { Menu } from "./Menu.tsx";
import "./Rail.css";
import { RailLinks } from "./RailLinks.tsx";

export function Rail({ current }: { current: string }) {
  return (
    <aside className="rail">
      <a className="rail-skip" href="#contenido">
        Saltar al contenido
      </a>
      <div className="rail-top">
        <a
          className="rail-logo"
          href={import.meta.env.BASE_URL}
          aria-label="Galaxia"
          onClick={followLink}
        >
          <svg viewBox="0 0 28 28" width="28" height="28" aria-hidden="true">
            <circle cx="14" cy="14" r="14" fill="currentColor" />
            <circle cx="14" cy="14" r="5" fill="#fff" />
          </svg>
        </a>
        <div className="rail-menu">
          <Menu current={current} />
        </div>
      </div>
      <div className="rail-wide">
        <RailLinks current={current} />
        <p className="rail-blurb">
          Una selección diaria de sitios, herramientas y recursos.
        </p>
        <a
          className="rail-source"
          href="https://github.com/totallynotdavid/urls"
        >
          Código en GitHub
        </a>
      </div>
    </aside>
  );
}
