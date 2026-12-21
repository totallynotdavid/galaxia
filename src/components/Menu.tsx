import { useEffect, useRef } from "react";
import "./Menu.css";
import { RailLinks } from "./RailLinks.tsx";

/** Matches the width at which Rail.css hides the menu button. */
const wide = "(min-width: 760px)";

function Glyph({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
      <path
        d={path}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** The section list as a full screen, for phones. */
export function Menu({ current }: { current: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => dialog.current?.close();

  // An open modal keeps the page inert, so it cannot outlive its button.
  useEffect(() => {
    const query = window.matchMedia(wide);
    const closeWhenWide = () => {
      if (query.matches) dialog.current?.close();
    };
    query.addEventListener("change", closeWhenWide);
    return () => query.removeEventListener("change", closeWhenWide);
  }, []);

  return (
    <>
      <button
        type="button"
        className="menu-button"
        aria-haspopup="dialog"
        aria-label="Abrir menú"
        onClick={() => dialog.current?.showModal()}
      >
        <Glyph path="M3 6.5h14M3 13.5h14" />
      </button>
      <dialog ref={dialog} className="menu" aria-label="Menú">
        <div className="menu-body">
          <button
            type="button"
            className="menu-button menu-close"
            aria-label="Cerrar menú"
            onClick={close}
          >
            <Glyph path="M5 5l10 10M15 5L5 15" />
          </button>
          <RailLinks current={current} onFollow={close} />
          <p className="menu-blurb">
            Una selección diaria de sitios, herramientas y recursos.
          </p>
          <a
            className="menu-source"
            href="https://github.com/totallynotdavid/urls"
          >
            Código en GitHub
          </a>
        </div>
      </dialog>
    </>
  );
}
