import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import type { Route } from "../src/routes.tsx";

const distDirectory = path.join(process.cwd(), "dist");
const templatePath = path.join(distDirectory, "index.html");
const serverEntryPath = path.join(distDirectory, "server", "entry-server.js");

const template = await readFile(templatePath, "utf8");
const { render, routes } = (await import(
  pathToFileURL(serverEntryPath).href
)) as {
  render: (pathname: string) => string;
  routes: Route[];
};
const outlet = '<div id="root"><!--ssr-outlet--></div>';
const metadataSlot = "<!--page-metadata-->";

if (!template.includes(outlet) || !template.includes(metadataSlot)) {
  throw new Error(
    `Expected an unrendered template at ${templatePath}. Run bun run build:client first.`,
  );
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

async function writeRoute(route: Route) {
  const { metadata } = route;
  const metadataTags = [
    `<title>${escapeHtml(metadata.title)}</title>`,
    `<meta name="description" content="${escapeHtml(metadata.description)}" />`,
    `<meta property="og:title" content="${escapeHtml(metadata.title)}" />`,
    ...(metadata.robots
      ? [`<meta name="robots" content="${metadata.robots}" />`]
      : []),
  ].join("\n    ");

  // React 19 emits preload hints before the rendered tree. Move them to the
  // head so they do not become children of the hydration root.
  const renderedApp = render(route.path);
  const resourceHints =
    renderedApp.match(/^(?:<link rel="preload"[^>]*\/>)+/)?.[0] ?? "";
  const appHtml = renderedApp.slice(resourceHints.length);

  const document = template
    // Replacer functions: page content holds `$&` and `$'`, which a replacement string expands.
    .replace(metadataSlot, () => `${metadataTags}${resourceHints}`)
    .replace(
      outlet,
      () => `<div id="root" data-prerendered="true">${appHtml}</div>`,
    );

  const output = path.join(distDirectory, route.path.slice(1), "index.html");
  await mkdir(path.dirname(output), { recursive: true });
  await writeFile(output, document);
}

await Promise.all(routes.map(writeRoute));
await rm(path.join(distDirectory, "server"), { recursive: true, force: true });
