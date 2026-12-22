import { home } from "./categories.ts";
import { FeedPage } from "./components/FeedPage.tsx";
import { NotFoundPage } from "./components/NotFoundPage.tsx";
import { ReviewPage } from "./components/ReviewPage.tsx";
import { listed } from "./data/review.ts";
import { sections } from "./data/sections.ts";
import { homeMetadata, sectionMetadata, type Metadata } from "./metadata.ts";
import { site } from "./site.ts";
import type { ReactElement } from "react";

export type Route = {
  path: string;
  element: ReactElement;
  metadata: Metadata;
  /** The day its newest entry was added, as YYYY-MM-DD. */
  updated?: string;
};

function lastAdded(slug: string) {
  return listed
    .filter((entry) => entry.category === slug)
    .map((entry) => entry.added)
    .toSorted()
    .at(-1);
}

export const routes: Route[] = [
  {
    path: "/",
    element: <FeedPage category={home} />,
    metadata: homeMetadata,
    updated: lastAdded(home.slug),
  },
  ...sections.map((category) => ({
    path: `/${category.slug}`,
    element: <FeedPage category={category} />,
    metadata: sectionMetadata(category.slug),
    updated: lastAdded(category.slug),
  })),
  {
    path: "/revision",
    element: <ReviewPage />,
    metadata: {
      title: `Enlaces por revisar · ${site.name}`,
      description: "Enlaces que fallaron en la última comprobación.",
      hidden: true,
    },
  },
];

export const notFound: Route = {
  path: "/404",
  element: <NotFoundPage />,
  metadata: {
    title: `Página no encontrada · ${site.name}`,
    description: "Esta página no existe.",
    hidden: true,
  },
};

export function resolveRoute(pathname: string): Route {
  const clean = pathname.replace(/\/+$/, "") || "/";
  return routes.find((route) => route.path === clean) ?? notFound;
}
