import { getDb } from "../client";
import type {
  AnimeRow,
  FilterOptions,
  LibraryQueryParams,
  LibrarySortKey,
  SeasonGroupCard,
  SeasonGroupDetail,
  SeasonGroupMemberRow,
  SeasonGroupRow,
  SeasonMemberDetail,
  WatchStatus,
} from "../types";

export async function deleteSeasonGroup(seasonGroupId: number): Promise<void> {
  const db = await getDb();
  await db.execute("DELETE FROM season_groups WHERE id = ?", [seasonGroupId]);
}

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
  watchStatus: WatchStatus;
  userScore: number | null;
  notes?: string | null;
}): Promise<number> {
  const db = await getDb();
  const result = await db.execute(
    `INSERT INTO season_groups (display_title, representative_anime_id, watch_status, user_score, notes)
     VALUES (?, ?, ?, ?, ?)`,
    [
      params.displayTitle,
      params.representativeAnimeId,
      params.watchStatus,
      params.userScore,
      params.notes ?? null,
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

// Whitelisted only — SQL identifiers can't be parameterized, so the sort key
// must never be interpolated directly from arbitrary input.
const SORT_ORDER_BY: Record<LibrarySortKey, string> = {
  alphabetical: "sg.display_title ASC",
  recently_added: "sg.created_at DESC",
  highest_rated: "sg.user_score DESC",
  lowest_rated: "sg.user_score ASC",
  most_episodes: "a.episodes DESC",
  release_year: "a.year DESC",
  popularity: "a.popularity ASC",
  // Surfaces what's actively being watched first, rather than alphabetical.
  watch_status: `CASE sg.watch_status
    WHEN 'watching' THEN 1
    WHEN 'on_hold' THEN 2
    WHEN 'plan_to_watch' THEN 3
    WHEN 'completed' THEN 4
    WHEN 'dropped' THEN 5
    ELSE 6
  END ASC`,
};

export async function getLibraryCards(
  params: LibraryQueryParams = {},
): Promise<SeasonGroupCard[]> {
  const db = await getDb();
  const { sortBy = "recently_added", filters = {}, searchQuery, limit } = params;

  let joinClauses = `
    LEFT JOIN anime a ON a.anime_id = sg.representative_anime_id
    LEFT JOIN artwork_cache ac ON ac.anime_id = a.anime_id AND ac.asset_type = 'poster' AND ac.status = 'downloaded'`;
  const joinValues: (string | number)[] = [];

  if (filters.genre) {
    joinClauses += `
      JOIN anime_genres fg ON fg.anime_id = sg.representative_anime_id
      JOIN genres g ON g.id = fg.genre_id AND g.name = ?`;
    joinValues.push(filters.genre);
  }
  if (filters.studio) {
    joinClauses += `
      JOIN anime_studios fs ON fs.anime_id = sg.representative_anime_id
      JOIN studios s ON s.id = fs.studio_id AND s.name = ?`;
    joinValues.push(filters.studio);
  }

  const whereClauses: string[] = [];
  const whereValues: (string | number)[] = [];

  if (filters.watchStatus) {
    whereClauses.push("sg.watch_status = ?");
    whereValues.push(filters.watchStatus);
  }
  if (filters.favoriteOnly) {
    whereClauses.push("sg.is_favorite = 1");
  }
  if (filters.year) {
    whereClauses.push("a.year = ?");
    whereValues.push(filters.year);
  }
  if (filters.minUserScore) {
    whereClauses.push("sg.user_score >= ?");
    whereValues.push(filters.minUserScore);
  }
  if (filters.minMalScore) {
    whereClauses.push("a.mal_score >= ?");
    whereValues.push(filters.minMalScore);
  }
  if (searchQuery) {
    whereClauses.push("sg.display_title LIKE ?");
    whereValues.push(`%${searchQuery}%`);
  }

  const whereSql = whereClauses.length
    ? `WHERE ${whereClauses.join(" AND ")}`
    : "";
  const orderBySql = SORT_ORDER_BY[sortBy] ?? SORT_ORDER_BY.recently_added;
  const limitSql = limit ? "LIMIT ?" : "";
  const limitValues = limit ? [limit] : [];

  return db.select<SeasonGroupCard[]>(
    `
    SELECT
      sg.id AS id,
      sg.display_title AS display_title,
      sg.watch_status AS watch_status,
      sg.user_score AS user_score,
      sg.is_favorite AS is_favorite,
      a.poster_url AS poster_url,
      ac.local_path AS local_poster_path,
      a.mal_score AS mal_score,
      a.episodes AS episodes,
      a.year AS year,
      (SELECT COUNT(*) FROM season_group_members m WHERE m.season_group_id = sg.id) AS season_count
    FROM season_groups sg
    ${joinClauses}
    ${whereSql}
    ORDER BY ${orderBySql}
    ${limitSql}
  `,
    [...joinValues, ...whereValues, ...limitValues],
  );
}

export async function getFilterOptions(): Promise<FilterOptions> {
  const db = await getDb();

  const genres = await db.select<{ name: string }[]>(`
    SELECT DISTINCT g.name FROM genres g
    JOIN anime_genres ag ON ag.genre_id = g.id
    JOIN season_groups sg ON sg.representative_anime_id = ag.anime_id
    ORDER BY g.name ASC
  `);
  const studios = await db.select<{ name: string }[]>(`
    SELECT DISTINCT s.name FROM studios s
    JOIN anime_studios ans ON ans.studio_id = s.id
    JOIN season_groups sg ON sg.representative_anime_id = ans.anime_id
    ORDER BY s.name ASC
  `);
  const years = await db.select<{ year: number }[]>(`
    SELECT DISTINCT a.year FROM anime a
    JOIN season_groups sg ON sg.representative_anime_id = a.anime_id
    WHERE a.year IS NOT NULL
    ORDER BY a.year DESC
  `);

  return {
    genres: genres.map((g) => g.name),
    studios: studios.map((s) => s.name),
    years: years.map((y) => y.year),
  };
}

export async function getFavoriteCards(): Promise<SeasonGroupCard[]> {
  return getLibraryCards({ filters: { favoriteOnly: true } });
}

export async function toggleFavorite(seasonGroupId: number): Promise<void> {
  const db = await getDb();
  await db.execute(
    "UPDATE season_groups SET is_favorite = 1 - is_favorite, updated_at = datetime('now') WHERE id = ?",
    [seasonGroupId],
  );
}

export async function updateWatchStatus(
  seasonGroupId: number,
  status: WatchStatus,
): Promise<void> {
  const db = await getDb();
  await db.execute(
    "UPDATE season_groups SET watch_status = ?, updated_at = datetime('now') WHERE id = ?",
    [status, seasonGroupId],
  );
}

export async function updateNotes(
  seasonGroupId: number,
  notes: string,
): Promise<void> {
  const db = await getDb();
  await db.execute(
    "UPDATE season_groups SET notes = ?, updated_at = datetime('now') WHERE id = ?",
    [notes, seasonGroupId],
  );
}

export async function updateTags(
  seasonGroupId: number,
  tags: string[],
): Promise<void> {
  const db = await getDb();
  await db.execute(
    "UPDATE season_groups SET tags_json = ?, updated_at = datetime('now') WHERE id = ?",
    [JSON.stringify(tags), seasonGroupId],
  );
}

export async function getSeasonGroupDetail(
  seasonGroupId: number,
): Promise<SeasonGroupDetail | null> {
  const db = await getDb();

  const groups = await db.select<SeasonGroupRow[]>(
    "SELECT * FROM season_groups WHERE id = ?",
    [seasonGroupId],
  );
  const group = groups[0];
  if (!group || !group.representative_anime_id) return null;

  const animeRows = await db.select<AnimeRow[]>(
    "SELECT * FROM anime WHERE anime_id = ?",
    [group.representative_anime_id],
  );
  const representativeAnime = animeRows[0];
  if (!representativeAnime) return null;

  const genres = await db.select<{ name: string }[]>(
    `SELECT g.name FROM genres g
     JOIN anime_genres ag ON ag.genre_id = g.id
     WHERE ag.anime_id = ?
     ORDER BY g.name ASC`,
    [group.representative_anime_id],
  );
  const studios = await db.select<{ name: string }[]>(
    `SELECT s.name FROM studios s
     JOIN anime_studios ans ON ans.studio_id = s.id
     WHERE ans.anime_id = ?
     ORDER BY s.name ASC`,
    [group.representative_anime_id],
  );

  const members = await db.select<SeasonMemberDetail[]>(
    `SELECT
       m.id AS member_id, m.season_group_id, m.anime_id, m.sequence_order, m.relation_to_previous,
       a.title, a.title_english, a.type, a.episodes, a.year, a.poster_url, a.mal_score
     FROM season_group_members m
     JOIN anime a ON a.anime_id = m.anime_id
     WHERE m.season_group_id = ?
     ORDER BY m.sequence_order ASC`,
    [seasonGroupId],
  );

  let tags: string[] = [];
  try {
    tags = group.tags_json ? JSON.parse(group.tags_json) : [];
  } catch {
    tags = [];
  }

  return {
    id: group.id,
    display_title: group.display_title,
    watch_status: group.watch_status,
    user_score: group.user_score,
    is_favorite: group.is_favorite,
    notes: group.notes,
    tags,
    representativeAnime,
    genres: genres.map((g) => g.name),
    studios: studios.map((s) => s.name),
    members,
  };
}
