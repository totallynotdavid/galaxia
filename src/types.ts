export type Entry = {
  id: string;
  name: string;
  url: string;
  category: string;
  sub?: string;
  note: string;
  /** Set when the site can be read in Spanish. Most others are in English. */
  lang?: "es";
  /** ISO date the link was added. */
  added: string;
  /** Thumbnail under public/, 640px wide avif. Its absence makes a text card. */
  image?: { src: string; width: number; height: number };
  /** Favicon under public/, 64px webp. */
  icon?: string;
  /** Silent looping clip under public/, shown over the image. */
  video?: string;
};

export type Category = {
  slug: string;
  title: string;
  group: "explorar" | "recursos";
  subtitle: string;
  subs: string[];
};

export type Sort = "recent" | "oldest" | "name";

/** A link that failed the last run of `bun run links`. */
export type LinkProblem = {
  id: string;
  /** The address that failed. A corrected entry no longer matches it. */
  url: string;
  /** A dead link leaves the galleries; a doubtful one stays. */
  state: "dead" | "doubtful";
  reason: string;
};

export type LinkReport = { checked: string; problems: LinkProblem[] };
