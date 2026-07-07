import { useCallback, useEffect, useState } from "react";
import { getLibraryCards } from "../database/queries/seasonGroupQueries";
import { getOverviewStats, getWatchStatusCounts } from "../database/queries/statisticsQueries";
import type { SeasonGroupCard } from "../database/types";

interface HomeDashboard {
  continueWatching: SeasonGroupCard[];
  recentlyAdded: SeasonGroupCard[];
  totalAnime: number;
  watchingCount: number;
  completedCount: number;
  favoriteCount: number;
}

const EMPTY: HomeDashboard = {
  continueWatching: [],
  recentlyAdded: [],
  totalAnime: 0,
  watchingCount: 0,
  completedCount: 0,
  favoriteCount: 0,
};

export function useHomeDashboard() {
  const [dashboard, setDashboard] = useState<HomeDashboard>(EMPTY);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const [continueWatching, recentlyAdded, overview, statusCounts, favorites] =
      await Promise.all([
        getLibraryCards({ filters: { watchStatus: "watching" }, sortBy: "recently_added", limit: 10 }),
        getLibraryCards({ sortBy: "recently_added", limit: 10 }),
        getOverviewStats(),
        getWatchStatusCounts(),
        getLibraryCards({ filters: { favoriteOnly: true }, limit: 1000 }),
      ]);
    setDashboard({
      continueWatching,
      recentlyAdded,
      totalAnime: overview.totalAnime,
      watchingCount: statusCounts.watching,
      completedCount: overview.completedCount,
      favoriteCount: favorites.length,
    });
    setLoading(false);
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { dashboard, loading, refresh };
}
