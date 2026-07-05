import { useCallback, useEffect, useState } from "react";
import { getLibraryCards } from "../database/queries/seasonGroupQueries";
import type { SeasonGroupCard } from "../database/types";

export function useAnimeList() {
  const [cards, setCards] = useState<SeasonGroupCard[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    const result = await getLibraryCards();
    setCards(result);
    setLoading(false);
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { cards, loading, refresh };
}
