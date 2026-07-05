import { getDb } from "../client";
import type { SeasonGroupCard, SeasonGroupMemberRow } from "../types";

/** Returns the season_group_id that already owns this anime, if any. */
export async function findGroupByAnimeId(
  animeId: number,
): Promise<number | null> {
  const db = await getDb();
  const rows = await db.select<{ season_group_id: number }[]>(
    "SELECT season_group_id FROM season_group_members WHERE anime_id = ?",
    [animeId],
  );
  return rows[0]?.season_group_id ?? null;
}

export async function createSeasonGroup(params: {
  displayTitle: string;
  representativeAnimeId: number;
  isCompleted: boolean;
  userScore: number | null;
}): Promise<number> {
  const db = await getDb();
  const result = await db.execute(
    `INSERT INTO season_groups (display_title, representative_anime_id, is_completed, user_score)
     VALUES (?, ?, ?, ?)`,
    [
      params.displayTitle,
      params.representativeAnimeId,
      params.isCompleted ? 1 : 0,
      params.userScore,
    ],
  );
  return result.lastInsertId as number;
}

export async function addSeasonGroupMember(params: {
  seasonGroupId: number;
  animeId: number;
  sequenceOrder: number;
  relationToPrevious: string | null;
}): Promise<void> {
  const db = await getDb();
  await db.execute(
    `INSERT INTO season_group_members (season_group_id, anime_id, sequence_order, relation_to_previous)
     VALUES (?, ?, ?, ?)
     ON CONFLICT(anime_id) DO NOTHING`,
    [
      params.seasonGroupId,
      params.animeId,
      params.sequenceOrder,
      params.relationToPrevious,
    ],
  );
}

export async function getSeasonGroupMembers(
  seasonGroupId: number,
): Promise<SeasonGroupMemberRow[]> {
  const db = await getDb();
  return db.select<SeasonGroupMemberRow[]>(
    "SELECT * FROM season_group_members WHERE season_group_id = ? ORDER BY sequence_order ASC",
    [seasonGroupId],
  );
}

export async function getLibraryCards(): Promise<SeasonGroupCard[]> {
  const db = await getDb();
  return db.select<SeasonGroupCard[]>(`
    SELECT
      sg.id AS id,
      sg.display_title AS display_title,
      sg.is_completed AS is_completed,
      sg.user_score AS user_score,
      sg.is_favorite AS is_favorite,
      a.poster_url AS poster_url,
      a.mal_score AS mal_score,
      a.episodes AS episodes,
      a.year AS year,
      (SELECT COUNT(*) FROM season_group_members m WHERE m.season_group_id = sg.id) AS season_count
    FROM season_groups sg
    LEFT JOIN anime a ON a.anime_id = sg.representative_anime_id
    ORDER BY sg.created_at DESC
  `);
}
