import { useEffect, useState } from "react";
import {
  getGenreDistribution,
  getOverviewStats,
  getReleaseYearDistribution,
  getScoreDistribution,
  getStudioDistribution,
  getWatchStatusCounts,
  type CategoryCount,
  type OverviewStats,
  type ScoreBucket,
  type WatchStatusCounts,
  type YearCount,
} from "../database/queries/statisticsQueries";

interface Statistics {
  overview: OverviewStats;
  scoreDistribution: ScoreBucket[];
  genreDistribution: CategoryCount[];
  studioDistribution: CategoryCount[];
  releaseYearDistribution: YearCount[];
  watchStatusCounts: WatchStatusCounts;
}

const EMPTY: Statistics = {
  overview: {
    totalAnime: 0,
    completedCount: 0,
    averageUserScore: null,
    totalEpisodes: 0,
    estimatedWatchMinutes: 0,
  },
  scoreDistribution: [],
  genreDistribution: [],
  studioDistribution: [],
  releaseYearDistribution: [],
  watchStatusCounts: {
    watching: 0,
    completed: 0,
    plan_to_watch: 0,
    dropped: 0,
    on_hold: 0,
  },
};

export function useStatistics() {
  const [stats, setStats] = useState<Statistics>(EMPTY);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const [overview, scoreDistribution, genreDistribution, studioDistribution, releaseYearDistribution, watchStatusCounts] =
        await Promise.all([
          getOverviewStats(),
          getScoreDistribution(),
          getGenreDistribution(),
          getStudioDistribution(),
          getReleaseYearDistribution(),
          getWatchStatusCounts(),
        ]);
      if (!cancelled) {
        setStats({
          overview,
          scoreDistribution,
          genreDistribution,
          studioDistribution,
          releaseYearDistribution,
          watchStatusCounts,
        });
        setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  return { stats, loading };
}
