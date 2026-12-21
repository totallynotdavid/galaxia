import { useSyncExternalStore } from "react";

const queries = [
  { query: "(min-width: 1100px)", columns: 4 },
  { query: "(min-width: 760px)", columns: 3 },
  { query: "(min-width: 480px)", columns: 2 },
] as const;

function count() {
  return (
    queries.find(({ query }) => window.matchMedia(query).matches)?.columns ?? 1
  );
}

function subscribe(onChange: () => void) {
  const lists = queries.map(({ query }) => window.matchMedia(query));
  for (const list of lists) list.addEventListener("change", onChange);
  return () => {
    for (const list of lists) list.removeEventListener("change", onChange);
  };
}

/** Server and first client render use 4 columns so hydration matches. */
export function useColumns() {
  return useSyncExternalStore(subscribe, count, () => 4);
}
