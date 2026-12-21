import { categories, home } from "../categories.ts";
import { checkedOn, findings, type Finding } from "../data/review.ts";
import { Icon } from "./Icon.tsx";
import { Rail } from "./Rail.tsx";
import "./ReviewPage.css";

const titles = new Map(
  [home, ...categories].map((category) => [category.slug, category.title]),
);

const groups = [
  {
    state: "dead",
    title: "Fuera de la galería",
    note: "La página o el dominio ya no existen.",
  },
  {
    state: "doubtful",
    title: "Por revisar",
    note: "Fallaron en la última comprobación, pero siguen en la galería.",
  },
] as const;

const day = new Intl.DateTimeFormat("es", {
  dateStyle: "long",
  timeZone: "UTC",
}).format(new Date(checkedOn));

function Row({ entry, problem }: Finding) {
  const external = { target: "_blank", rel: "noopener noreferrer" };
  return (
    <li className="finding">
      <Icon entry={entry} />
      <div className="finding-text">
        <span className="finding-name">{entry.name}</span>
        <span className="finding-detail">
          {`${problem.reason}\u00A0· ${titles.get(entry.category)}`}
        </span>
      </div>
      <div className="finding-links">
        <a
          href={entry.url}
          aria-label={`Abrir ${entry.name}`}
          title={entry.url}
          {...external}
        >
          Abrir
        </a>
        <a
          href={`https://web.archive.org/web/2/${entry.url}`}
          aria-label={`Copia archivada de ${entry.name}`}
          {...external}
        >
          Copia
        </a>
      </div>
    </li>
  );
}

export function ReviewPage() {
  return (
    <div className="shell">
      <Rail current="revision" base={import.meta.env.BASE_URL} />
      <main className="main review">
        <header className="title-row">
          <h1 className="title">Enlaces por revisar</h1>
          <p className="subtitle">Última comprobación: {day}</p>
        </header>
        {groups.map((group) => {
          const rows = findings.filter(
            ({ problem }) => problem.state === group.state,
          );
          return (
            <section key={group.state} className="review-group">
              <h2 className="review-title">
                {group.title}{" "}
                <span className="review-count">{rows.length}</span>
              </h2>
              <p className="subtitle">{group.note}</p>
              <ul className="findings">
                {rows.map((finding) => (
                  <Row key={finding.entry.id} {...finding} />
                ))}
              </ul>
            </section>
          );
        })}
      </main>
    </div>
  );
}
