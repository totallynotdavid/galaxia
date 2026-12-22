import { useMemo } from "react";
import { setParams, useQuery } from "../location.ts";
import type { Category, Sort } from "../types.ts";

const sortParams: Record<Sort, string> = {
  recent: "recientes",
  oldest: "antiguos",
  name: "nombre",
};

const sorts = Object.keys(sortParams) as Sort[];

/** News first in a feed; a library is looked up by name. */
function defaultSort(category: Category): Sort {
  return category.group === "recursos" ? "name" : "recent";
}

/** Filter, order and search text, kept in the address so a view can be shared. */
export function useFilters(category: Category) {
  const search = useQuery();
  return useMemo(() => {
    const params = new URLSearchParams(search);
    const sub = params.get("filtro");
    const order = params.get("orden");
    const usual = defaultSort(category);
    return {
      sub: sub && category.subs.includes(sub) ? sub : null,
      sort: sorts.find((sort) => sortParams[sort] === order) ?? usual,
      query: params.get("q") ?? "",
      setSub: (value: string | null) => setParams({ filtro: value }),
      /** The usual order stays out of the address. */
      setSort: (value: Sort) =>
        setParams({ orden: value === usual ? null : sortParams[value] }),
      setQuery: (value: string) => setParams({ q: value }),
    };
  }, [search, category]);
}
