import { useCallback, useEffect, useState } from "react";
import {
  getFilterOptions,
  getLibraryCards,
} from "../database/queries/seasonGroupQueries";
import type {
  FilterOptions,
  LibraryQueryParams,
  SeasonGroupCard,
} from "../database/types";

const EMPTY_FILTER_OPTIONS: FilterOptions = { genres: [], studios: [], years: [] };

export function useAnimeList(params: LibraryQueryParams) {
  const [cards, setCards] = useState<SeasonGroupCard[]>([]);
  const [filterOptions, setFilterOptions] = useState<FilterOptions>(EMPTY_FILTER_OPTIONS);
  const [loading, setLoading] = useState(true);

  const { sortBy, searchQuery } = params;
  const filters = params.filters ?? {};
  const filtersKey = JSON.stringify(filters);

  const refresh = useCallback(async () => {
    setLoading(true);
    const result = await getLibraryCards({ sortBy, filters, searchQuery });
    setCards(result);
    setLoading(false);
  }, [sortBy, filtersKey, searchQuery]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    getFilterOptions().then(setFilterOptions);
  }, []);

  return { cards, filterOptions, loading, refresh };
}
