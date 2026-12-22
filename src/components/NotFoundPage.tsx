import { followLink } from "../location.ts";
import "./NotFoundPage.css";
import { Rail } from "./Rail.tsx";

export function NotFoundPage() {
  return (
    <div className="shell">
      <Rail current="" />
      <main className="main" id="contenido" tabIndex={-1}>
        <header className="title-row">
          <h1 className="title">Esta página no existe</h1>
          <p className="subtitle">
            Puede que el enlace esté mal escrito o que la sección haya cambiado.
          </p>
        </header>
        <a
          className="not-found-link"
          href={import.meta.env.BASE_URL}
          onClick={followLink}
        >
          Ver los últimos enlaces
        </a>
      </main>
    </div>
  );
}
