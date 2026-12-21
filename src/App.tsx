import { useEffect } from "react";
import { usePathname } from "./location.ts";
import { resolveRoute } from "./routes.tsx";

export function App({ pathname }: { pathname: string }) {
  const { element, metadata } = resolveRoute(usePathname(pathname));
  useEffect(() => {
    document.title = metadata.title;
  }, [metadata.title]);
  return element;
}
