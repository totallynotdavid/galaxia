import { describe, isArchived } from "../describe.ts";
import type { Entry } from "../types.ts";
import { Icon } from "./Icon.tsx";
import { LanguageMark } from "./LanguageMark.tsx";
import { LinkMark } from "./LinkMark.tsx";
import "./Library.css";

function Row({ entry }: { entry: Entry }) {
  return (
    <li>
      <a
        className="library-link"
        href={entry.url}
        target="_blank"
        rel="noopener noreferrer"
        hrefLang={entry.lang}
      >
        <Icon entry={entry} />
        <span className="library-text">
          <span className="library-name">{entry.name}</span>
          <span className="library-note">{describe(entry)}</span>
        </span>
        <span className="library-mark">
          {entry.lang && <LanguageMark />}
          <LinkMark archived={isArchived(entry)} />
        </span>
      </a>
    </li>
  );
}

/** Links as plain rows, for sections that are looked up instead of browsed. */
export function LibraryList({ entries }: { entries: Entry[] }) {
  return (
    <ul className="library-list">
      {entries.map((entry) => (
        <Row key={entry.id} entry={entry} />
      ))}
    </ul>
  );
}

/** A whole section under one heading per topic, in the order of its filters. */
export function Library({
  entries,
  subs,
}: {
  entries: Entry[];
  subs: string[];
}) {
  const topics = [undefined, ...subs]
    .map((sub) => ({
      title: sub ?? "General",
      entries: entries.filter((entry) => entry.sub === sub),
    }))
    .filter((topic) => topic.entries.length > 0);
  if (topics.length < 2) return <LibraryList entries={entries} />;

  return topics.map((topic) => (
    <section key={topic.title} className="library-topic">
      <h2 className="library-title">
        {topic.title}{" "}
        <span className="library-count">{topic.entries.length}</span>
      </h2>
      <LibraryList entries={topic.entries} />
    </section>
  ));
}
