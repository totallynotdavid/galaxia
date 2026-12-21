import { useMemo } from "react";
import { setParams, useQuery } from "../location.ts";
import type { Category, Sort } from "../types.ts";

/** Parameter values for each order. The default stays out of the address. */
const sortParams: Record<Sort, string | null> = {
  recent: null,
  oldest: "antiguos",
  name: "nombre",
};

function readSort(value: string | null): Sort {
  if (value === sortParams.oldest) return "oldest";
  return value === sortParams.name ? "name" : "recent";
}

/** Filter, order and search text, kept in the address so a view can be shared. */
export function useFilters(category: Category) {
  const search = useQuery();
  return useMemo(() => {
    const params = new URLSearchParams(search);
    const sub = params.get("filtro");
    return {
      sub: sub && category.subs.includes(sub) ? sub : null,
      sort: readSort(params.get("orden")),
      query: params.get("q") ?? "",
      setSub: (value: string | null) => setParams({ filtro: value }),
      setSort: (value: Sort) => setParams({ orden: sortParams[value] }),
      setQuery: (value: string) => setParams({ q: value }),
    };
  }, [search, category]);
}
