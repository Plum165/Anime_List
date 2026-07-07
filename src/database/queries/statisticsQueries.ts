import { getDb } from "../client";
import { parseDurationMinutes } from "../../utils/parseDuration";
import type { WatchStatus } from "../types";

export interface OverviewStats {
  totalAnime: number;
  completedCount: number;
  averageUserScore: number | null;
  totalEpisodes: number;
  estimatedWatchMinutes: number;
}

export async function getOverviewStats(): Promise<OverviewStats> {
  const db = await getDb();

  const [{ totalAnime, completedCount, averageUserScore }] = await db.select<
    { totalAnime: number; completedCount: number; averageUserScore: number | null }[]
  >(`
    SELECT
      COUNT(*) AS totalAnime,
      SUM(CASE WHEN watch_status = 'completed' THEN 1 ELSE 0 END) AS completedCount,
      AVG(user_score) AS averageUserScore
    FROM season_groups
  `);

  const episodeRows = await db.select<{ episodes: number | null }[]>(`
    SELECT a.episodes AS episodes
    FROM season_group_members m
    JOIN anime a ON a.anime_id = m.anime_id
  `);
  const totalEpisodes = episodeRows.reduce((sum, row) => sum + (row.episodes ?? 0), 0);

  const completedMemberRows = await db.select<
    { episodes: number | null; duration: string | null }[]
  >(`
    SELECT a.episodes AS episodes, a.duration AS duration
    FROM season_groups sg
    JOIN season_group_members m ON m.season_group_id = sg.id
    JOIN anime a ON a.anime_id = m.anime_id
    WHERE sg.watch_status = 'completed'
  `);
  const estimatedWatchMinutes = completedMemberRows.reduce(
    (sum, row) => sum + (row.episodes ?? 0) * parseDurationMinutes(row.duration),
    0,
  );

  return {
    totalAnime,
    completedCount,
    averageUserScore,
    totalEpisodes,
    estimatedWatchMinutes,
  };
}

export interface ScoreBucket {
  score: number;
  count: number;
}

export async function getScoreDistribution(): Promise<ScoreBucket[]> {
  const db = await getDb();
  const rows = await db.select<{ score: number; count: number }[]>(`
    SELECT user_score AS score, COUNT(*) AS count
    FROM season_groups
    WHERE user_score IS NOT NULL
    GROUP BY user_score
  `);
  const counts = new Map(rows.map((r) => [r.score, r.count]));
  return Array.from({ length: 10 }, (_, i) => {
    const score = i + 1;
    return { score, count: counts.get(score) ?? 0 };
  });
}

export interface CategoryCount {
  name: string;
  count: number;
}

export async function getGenreDistribution(limit = 10): Promise<CategoryCount[]> {
  const db = await getDb();
  return db.select<CategoryCount[]>(
    `
    SELECT g.name AS name, COUNT(*) AS count
    FROM genres g
    JOIN anime_genres ag ON ag.genre_id = g.id
    JOIN season_groups sg ON sg.representative_anime_id = ag.anime_id
    GROUP BY g.name
    ORDER BY count DESC
    LIMIT ?
  `,
    [limit],
  );
}

export async function getStudioDistribution(limit = 10): Promise<CategoryCount[]> {
  const db = await getDb();
  return db.select<CategoryCount[]>(
    `
    SELECT s.name AS name, COUNT(*) AS count
    FROM studios s
    JOIN anime_studios ans ON ans.studio_id = s.id
    JOIN season_groups sg ON sg.representative_anime_id = ans.anime_id
    GROUP BY s.name
    ORDER BY count DESC
    LIMIT ?
  `,
    [limit],
  );
}

export interface YearCount {
  year: number;
  count: number;
}

export async function getReleaseYearDistribution(): Promise<YearCount[]> {
  const db = await getDb();
  return db.select<YearCount[]>(`
    SELECT a.year AS year, COUNT(*) AS count
    FROM anime a
    JOIN season_groups sg ON sg.representative_anime_id = a.anime_id
    WHERE a.year IS NOT NULL
    GROUP BY a.year
    ORDER BY a.year ASC
  `);
}

export type WatchStatusCounts = Record<WatchStatus, number>;

const EMPTY_WATCH_STATUS_COUNTS: WatchStatusCounts = {
  watching: 0,
  completed: 0,
  plan_to_watch: 0,
  dropped: 0,
  on_hold: 0,
};

export async function getWatchStatusCounts(): Promise<WatchStatusCounts> {
  const db = await getDb();
  const rows = await db.select<{ watch_status: WatchStatus; count: number }[]>(`
    SELECT watch_status, COUNT(*) AS count
    FROM season_groups
    GROUP BY watch_status
  `);
  const counts = { ...EMPTY_WATCH_STATUS_COUNTS };
  for (const row of rows) {
    counts[row.watch_status] = row.count;
  }
  return counts;
}
