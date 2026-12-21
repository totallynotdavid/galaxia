import { home } from "./categories.ts";
import { FeedPage } from "./components/FeedPage.tsx";
import { ReviewPage } from "./components/ReviewPage.tsx";
import { sections } from "./data/sections.ts";
import type { ReactElement } from "react";

export type Route = {
  path: string;
  element: ReactElement;
  metadata: { title: string; description: string; robots?: "noindex" };
};

const site = "Galaxia";

export const routes: Route[] = [
  {
    path: "/",
    element: <FeedPage category={home} />,
    metadata: { title: `${site}: ${home.title}`, description: home.subtitle },
  },
  ...sections.map((category) => ({
    path: `/${category.slug}`,
    element: <FeedPage category={category} />,
    metadata: {
      title: `${category.title} · ${site}`,
      description: category.subtitle,
    },
  })),
  {
    path: "/revision",
    element: <ReviewPage />,
    metadata: {
      title: `Enlaces por revisar · ${site}`,
      description: "Enlaces que fallaron en la última comprobación.",
      robots: "noindex",
    },
  },
];

export function resolveRoute(pathname: string): Route {
  const clean = pathname.replace(/\/+$/, "") || "/";
  return routes.find((route) => route.path === clean) ?? routes[0];
}
