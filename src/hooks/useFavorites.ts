import { useCallback, useEffect, useState } from "react";
import { getFavoriteCards } from "../database/queries/seasonGroupQueries";
import type { SeasonGroupCard } from "../database/types";

export function useFavorites() {
  const [cards, setCards] = useState<SeasonGroupCard[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    setCards(await getFavoriteCards());
    setLoading(false);
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { cards, loading, refresh };
}
