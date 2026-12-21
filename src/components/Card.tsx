import { describe, isArchived } from "../describe.ts";
import type { Entry } from "../types.ts";
import { Icon } from "./Icon.tsx";
import { LinkMark } from "./LinkMark.tsx";
import "./Card.css";

export function Card({ entry }: { entry: Entry }) {
  const archived = isArchived(entry);
  const link = {
    href: entry.url,
    target: "_blank",
    rel: "noopener noreferrer",
  };

  if (entry.image) {
    return (
      <article className="card">
        <a
          className="media"
          {...link}
          aria-label={archived ? `${entry.name}, copia archivada` : entry.name}
          style={{
            aspectRatio: `${entry.image.width} / ${entry.image.height}`,
          }}
        >
          <img
            className="media-image"
            src={`${import.meta.env.BASE_URL}${entry.image.src}`}
            width={entry.image.width}
            height={entry.image.height}
            alt=""
            loading="lazy"
          />
          <span className="media-label">
            <span className="media-icon">
              <Icon entry={entry} />
            </span>
            <span className="media-name">{entry.name}</span>
          </span>
          <span className="media-mark">
            <LinkMark archived={archived} />
          </span>
        </a>
      </article>
    );
  }

  return (
    <article className="card">
      <a className="text-card" {...link}>
        <span className="text-card-head">
          <Icon entry={entry} />
          <span className="text-card-name">{entry.name}</span>
          <span className="text-card-mark">
            <LinkMark archived={archived} />
          </span>
        </span>
        <span className="text-card-note">{describe(entry)}</span>
      </a>
    </article>
  );
}
