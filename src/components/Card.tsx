import { describe } from "../describe.ts";
import type { Entry } from "../types.ts";
import "./Card.css";

function Arrow() {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
      <path
        d="M5 4.5h6.5V11M11.25 4.75 4.5 11.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      />
    </svg>
  );
}

function Icon({ entry }: { entry: Entry }) {
  const base = import.meta.env.BASE_URL;
  if (entry.icon)
    return (
      <img
        className="icon"
        src={`${base}${entry.icon}`}
        width="28"
        height="28"
        alt=""
        loading="lazy"
      />
    );
  return (
    <span className="icon icon-letter" aria-hidden="true">
      {entry.name.slice(0, 1).toUpperCase()}
    </span>
  );
}

export function Card({ entry }: { entry: Entry }) {
  const base = import.meta.env.BASE_URL;
  const link = {
    href: entry.url,
    target: "_blank",
    rel: "noopener noreferrer",
  };

  if (entry.image) {
    return (
      <article className="card">
        <div
          className="media"
          style={{
            aspectRatio: `${entry.image.width} / ${entry.image.height}`,
          }}
        >
          <img
            src={`${base}${entry.image.src}`}
            width={entry.image.width}
            height={entry.image.height}
            alt={entry.name}
            loading="lazy"
          />
          <a className="media-link" {...link} aria-label={entry.name} />
          <div className="media-overlay">
            <span className="media-label">
              <span className="media-icon">
                <Icon entry={entry} />
              </span>
              <span className="media-name">{entry.name}</span>
            </span>
            <span className="media-arrow">
              <Arrow />
            </span>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="card">
      <a className="text-card" {...link}>
        <span className="text-card-head">
          <Icon entry={entry} />
          <span className="text-card-name">{entry.name}</span>
          <span className="text-card-arrow">
            <Arrow />
          </span>
        </span>
        <span className="text-card-note">{describe(entry)}</span>
      </a>
    </article>
  );
}
