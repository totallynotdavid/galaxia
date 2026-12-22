/** What a page says about itself, with every address already absolute. */
export type Page = {
  /** HTTP status, or 0 when the browser does not report one. */
  status: number;
  address: string;
  title: string;
  siteName: string;
  description: string;
  image: string;
  /** Best candidate first. */
  icons: string[];
  spanish: boolean;
};

const loadLimit = 30_000;
/** Time for entrance animations to end before a screenshot. */
const settleTime = 2500;

// Runs inside the page.
const readPageScript = `(() => {
  const meta = (...names) => {
    for (const name of names) {
      const tag = document.querySelector(
        'meta[property="' + name + '"], meta[name="' + name + '"]',
      );
      if (tag?.content.trim()) return tag.content.trim();
    }
    return "";
  };
  const absolute = (address) => {
    try { return address ? new URL(address, document.baseURI).href : ""; }
    catch { return ""; }
  };
  const score = (link) => {
    if (link.type === "image/svg+xml" || /\\.svg($|\\?)/.test(link.href)) return 1000;
    const size = parseInt(link.sizes?.value, 10) || 16;
    return link.relList.contains("icon") ? size : Math.min(size, 60);
  };
  const icons = [...document.querySelectorAll('link[rel~="icon"], link[rel="apple-touch-icon"]')]
    .filter((link) => link.href && !/dark/.test(link.media))
    .toSorted((a, b) => score(b) - score(a))
    .map((link) => link.href);
  const languages = [
    document.documentElement.lang,
    ...[...document.querySelectorAll("link[hreflang]")].map((link) => link.hreflang),
  ];
  return {
    status: performance.getEntriesByType("navigation")[0]?.responseStatus ?? 0,
    address: location.href,
    title: document.title.trim(),
    siteName: meta("og:site_name", "application-name"),
    ogTitle: meta("og:title", "twitter:title"),
    description: meta("description", "og:description"),
    image: absolute(meta("og:image", "og:image:url", "twitter:image")),
    icons: [...icons, absolute("/favicon.ico")],
    spanish: languages.some((language) => /^es\\b/i.test(language)),
  };
})()`;

const drawIcon = (source: string) => `(async () => {
  const image = new Image();
  image.src = ${JSON.stringify(source)};
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const width = image.naturalWidth || 64;
  const height = image.naturalHeight || 64;
  const scale = 64 / Math.max(width, height);
  const context = canvas.getContext("2d");
  context.imageSmoothingQuality = "high";
  context.drawImage(
    image,
    (64 - width * scale) / 2, (64 - height * scale) / 2,
    width * scale, height * scale,
  );
  return canvas.toDataURL("image/webp", 0.9);
})()`;

export async function openBrowser() {
  // The proportions of a social preview image, which most thumbnails are.
  const view = new Bun.WebView({
    width: 1280,
    height: 672,
    backend: "chrome",
  });
  await view.navigate("about:blank");
  const agent = await view.evaluate<string>("navigator.userAgent");
  // Many sites answer 403 to a browser that calls itself headless.
  await view.cdp("Network.setUserAgentOverride", {
    userAgent: agent.replace("HeadlessChrome", "Chrome"),
  });
  await view.cdp("Emulation.setScrollbarsHidden", { hidden: true });

  return {
    async read(url: string): Promise<Page> {
      // A page that never stops loading can still be read.
      await Promise.race([view.navigate(url), Bun.sleep(loadLimit)]);
      const { ogTitle, ...page } = await view.evaluate<
        Page & { ogTitle: string }
      >(readPageScript);
      return { ...page, title: ogTitle || page.title };
    },

    async screenshot(): Promise<Buffer> {
      await Bun.sleep(settleTime);
      return view.screenshot({ encoding: "buffer", format: "png" });
    },

    /** Redraws any icon a browser can show, ICO and SVG included, as 64px webp. */
    async convertIcon(bytes: Uint8Array, type: string): Promise<Buffer> {
      // A blank page has no content policy to refuse the image.
      await view.navigate("about:blank");
      const source = `data:${type};base64,${Buffer.from(bytes).toString("base64")}`;
      const drawn = await view.evaluate<string>(drawIcon(source));
      return Buffer.from(drawn.slice(drawn.indexOf(",") + 1), "base64");
    },

    close: () => view.close(),
  };
}

export type Browser = Awaited<ReturnType<typeof openBrowser>>;
