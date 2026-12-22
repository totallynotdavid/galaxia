import { home } from "../src/categories.ts";
import type { Route } from "../src/routes.tsx";
import { site } from "../src/site.ts";

const root = `${site.origin}${site.base}`;

/** The public address of a path. Pages serves folders, so each ends in a slash. */
export function address(path: string) {
  const clean = path.replace(/^\/|\/$/g, "");
  return clean ? `${root}${clean}/` : root;
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function structuredData({ path, metadata }: Route) {
  const website = {
    "@type": "WebSite",
    "@id": `${root}#website`,
    name: site.name,
    url: root,
    description: site.description,
    inLanguage: "es",
  };
  if (address(metadata.canonical ?? path) === root)
    return { "@context": "https://schema.org", ...website };

  const url = address(path);
  return {
    "@context": "https://schema.org",
    "@graph": [
      website,
      {
        "@type": "CollectionPage",
        "@id": url,
        url,
        name: metadata.title,
        description: metadata.description,
        inLanguage: "es",
        isPartOf: { "@id": website["@id"] },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: site.name, item: root },
          {
            "@type": "ListItem",
            position: 2,
            name: metadata.title.split(" · ")[0],
            item: url,
          },
        ],
      },
    ],
  };
}

export function headTags(route: Route) {
  const { metadata } = route;
  const title = escapeHtml(metadata.title);
  const description = escapeHtml(metadata.description);
  const tags = [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
  ];
  if (metadata.hidden)
    return [...tags, `<meta name="robots" content="noindex" />`].join("\n    ");

  const url = address(metadata.canonical ?? route.path);
  // `<` would let page copy close the script element.
  const data = JSON.stringify(structuredData(route)).replaceAll("<", "\\u003c");
  return [
    ...tags,
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${site.name}" />`,
    `<meta property="og:locale" content="es" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta property="og:image" content="${root}social.jpg" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${site.name}: ${escapeHtml(home.subtitle)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<script type="application/ld+json">${data}</script>`,
  ].join("\n    ");
}

export function sitemap(routes: Route[]) {
  const urls = routes
    .filter(({ metadata }) => !metadata.hidden && !metadata.canonical)
    .map(({ path, updated }) => {
      const lastmod = updated ? `<lastmod>${updated}</lastmod>` : "";
      return `  <url><loc>${address(path)}</loc>${lastmod}</url>`;
    });
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    "</urlset>",
    "",
  ].join("\n");
}
