import { categories, home } from "./categories.ts";
import { FeedPage } from "./components/FeedPage.tsx";
import type { ReactElement } from "react";

export type Route = {
  path: string;
  element: ReactElement;
  metadata: { title: string; description: string };
};

const site = "Galaxia";

export const routes: Route[] = [
  {
    path: "/",
    element: <FeedPage category={home} />,
    metadata: { title: `${site}: ${home.title}`, description: home.subtitle },
  },
  ...categories.map((category) => ({
    path: `/${category.slug}`,
    element: <FeedPage category={category} />,
    metadata: {
      title: `${category.title} · ${site}`,
      description: category.subtitle,
    },
  })),
];

export function resolveRoute(pathname: string): Route {
  const clean = pathname.replace(/\/+$/, "") || "/";
  return routes.find((route) => route.path === clean) ?? routes[0];
}
