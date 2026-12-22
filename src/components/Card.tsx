import { describe, isArchived } from "../describe.ts";
import type { Entry } from "../types.ts";
import { Clip } from "./Clip.tsx";
import { Icon } from "./Icon.tsx";
import { LanguageMark } from "./LanguageMark.tsx";
import { LinkMark } from "./LinkMark.tsx";
import "./Card.css";

/** `order` is the position in the feed, which lanes alone do not show. */
export function Card({ entry, order }: { entry: Entry; order: number }) {
  const archived = isArchived(entry);
  const link = {
    href: entry.url,
    target: "_blank",
    rel: "noopener noreferrer",
    hrefLang: entry.lang,
  };

  if (entry.image) {
    return (
      <article className="card" style={{ order }}>
        <a
          className="media"
          {...link}
          aria-label={[
            entry.name,
            entry.lang && "en español",
            archived && "copia archivada",
          ]
            .filter(Boolean)
            .join(", ")}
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
            loading={order === 0 ? "eager" : "lazy"}
            fetchPriority={order === 0 ? "high" : undefined}
          />
          {entry.video && <Clip src={entry.video} />}
          <span className="media-label">
            <span className="media-icon">
              <Icon entry={entry} />
            </span>
            <span className="media-name">{entry.name}</span>
          </span>
          <span className="media-mark">
            {entry.lang && <LanguageMark />}
            <LinkMark archived={archived} />
          </span>
        </a>
      </article>
    );
  }

  return (
    <article className="card" style={{ order }}>
      <a className="text-card" {...link}>
        <span className="text-card-head">
          <Icon entry={entry} />
          <span className="text-card-name">{entry.name}</span>
          <span className="text-card-mark">
            {entry.lang && <LanguageMark />}
            <LinkMark archived={archived} />
          </span>
        </span>
        <span className="text-card-note">{describe(entry)}</span>
      </a>
    </article>
  );
}
