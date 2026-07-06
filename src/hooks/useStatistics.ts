import { useEffect, useState } from "react";
import {
  getCompletionBreakdown,
  getGenreDistribution,
  getOverviewStats,
  getReleaseYearDistribution,
  getScoreDistribution,
  getStudioDistribution,
  type CategoryCount,
  type CompletionBreakdown,
  type OverviewStats,
  type ScoreBucket,
  type YearCount,
} from "../database/queries/statisticsQueries";

interface Statistics {
  overview: OverviewStats;
  scoreDistribution: ScoreBucket[];
  genreDistribution: CategoryCount[];
  studioDistribution: CategoryCount[];
  releaseYearDistribution: YearCount[];
  completionBreakdown: CompletionBreakdown;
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
  completionBreakdown: { completed: 0, notCompleted: 0 },
};

export function useStatistics() {
  const [stats, setStats] = useState<Statistics>(EMPTY);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const [overview, scoreDistribution, genreDistribution, studioDistribution, releaseYearDistribution, completionBreakdown] =
        await Promise.all([
          getOverviewStats(),
          getScoreDistribution(),
          getGenreDistribution(),
          getStudioDistribution(),
          getReleaseYearDistribution(),
          getCompletionBreakdown(),
        ]);
      if (!cancelled) {
        setStats({
          overview,
          scoreDistribution,
          genreDistribution,
          studioDistribution,
          releaseYearDistribution,
          completionBreakdown,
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
