import { type MouseEvent, useSyncExternalStore } from "react";

const base = import.meta.env.BASE_URL.replace(/\/$/, "");
const listeners = new Set<() => void>();

function notify() {
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("popstate", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("popstate", listener);
  };
}

/** The path under the site's base. `initial` is the path that was prerendered. */
export function usePathname(initial: string) {
  return useSyncExternalStore(
    subscribe,
    () => window.location.pathname.slice(base.length) || "/",
    () => initial,
  );
}

/** The query string. Prerendered pages have none, so hydration starts empty. */
export function useQuery() {
  return useSyncExternalStore(
    subscribe,
    () => window.location.search,
    () => "",
  );
}

/** Sets or, with null, removes query parameters without a history entry. */
export function setParams(changes: Record<string, string | null>) {
  const url = new URL(window.location.href);
  for (const [name, value] of Object.entries(changes)) {
    if (value) url.searchParams.set(name, value);
    else url.searchParams.delete(name);
  }
  window.history.replaceState(null, "", url);
  notify();
}

/** Click handler for links inside the site. Modified clicks stay native. */
export function followLink(event: MouseEvent<HTMLAnchorElement>) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  window.history.pushState(null, "", event.currentTarget.href);
  notify();
  window.scrollTo(0, 0);
}
