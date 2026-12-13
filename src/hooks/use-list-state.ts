"use client";

import { useCallback, useState } from "react";
import { useDebouncedValue } from "./use-debounced-value";

/**
 * Page, search and filters for a paginated list. Changing the search or a
 * filter goes back to page 1, and the search is debounced so typing sends
 * one request instead of one per key.
 */
export function useListState<F extends Record<string, string>>(initialFilters: F) {
  const [page, setPage] = useState(1);
  const [search, setSearchValue] = useState("");
  const [filters, setFilters] = useState<F>(initialFilters);
  const debouncedSearch = useDebouncedValue(search.trim());

  const setSearch = useCallback((value: string) => {
    setSearchValue(value);
    setPage(1);
  }, []);

  const setFilter = useCallback(<K extends keyof F>(key: K, value: F[K]) => {
    setFilters((current) => ({ ...current, [key]: value }));
    setPage(1);
  }, []);

  const isFiltered = !!debouncedSearch || Object.values(filters).some(Boolean);

  return { page, setPage, search, setSearch, debouncedSearch, filters, setFilter, isFiltered };
}
