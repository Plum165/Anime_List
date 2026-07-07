import { getDb } from "../client";
import type { AnimeRow } from "../types";
import type { JikanAnime } from "../../services/jikan/types";

export async function getAnimeById(animeId: number): Promise<AnimeRow | null> {
  const db = await getDb();
  const rows = await db.select<AnimeRow[]>(
    "SELECT * FROM anime WHERE anime_id = ?",
    [animeId],
  );
  return rows[0] ?? null;
}

/** Real MAL ids are always positive, so manually-created entries (no Jikan
 * match) use negative synthetic ids, guaranteed never to collide. */
export async function getNextSyntheticAnimeId(): Promise<number> {
  const db = await getDb();
  const rows = await db.select<{ minId: number | null }[]>(
    "SELECT MIN(anime_id) AS minId FROM anime WHERE anime_id < 0",
  );
  const min = rows[0]?.minId;
  return min == null ? -1 : min - 1;
}

/** Inserts a bare manually-created anime row (no Jikan data at all). */
export async function createManualAnimeRow(params: {
  animeId: number;
  title: string;
  episodes: number | null;
}): Promise<void> {
  const db = await getDb();
  const now = new Date().toISOString();
  await db.execute(
    `INSERT INTO anime (anime_id, title, episodes, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?)`,
    [params.animeId, params.title, params.episodes, now, now],
  );
}

/** Updates title/episodes on a manually-created (synthetic id) anime row. */
export async function updateManualAnimeRow(
  animeId: number,
  params: { title: string; episodes: number | null },
): Promise<void> {
  const db = await getDb();
  await db.execute(
    "UPDATE anime SET title = ?, episodes = ?, updated_at = datetime('now') WHERE anime_id = ?",
    [params.title, params.episodes, animeId],
  );
}

export async function deleteAnimeRow(animeId: number): Promise<void> {
  const db = await getDb();
  await db.execute("DELETE FROM anime WHERE anime_id = ?", [animeId]);
}

/** Inserts or refreshes an anime's cached Jikan data, plus its genres/studios. */
export async function upsertAnime(anime: JikanAnime): Promise<void> {
  const db = await getDb();
  const now = new Date().toISOString();

  await db.execute(
    `INSERT INTO anime (
      anime_id, title, title_english, title_japanese, synopsis, type, source,
      episodes, duration, airing_status, aired_from, aired_to, content_rating,
      mal_score, scored_by, rank, popularity, season, year,
      poster_url, poster_url_large, trailer_youtube_id, trailer_url,
      raw_json, jikan_fetched_at, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(anime_id) DO UPDATE SET
      title = excluded.title,
      title_english = excluded.title_english,
      title_japanese = excluded.title_japanese,
      synopsis = excluded.synopsis,
      type = excluded.type,
      source = excluded.source,
      episodes = excluded.episodes,
      duration = excluded.duration,
      airing_status = excluded.airing_status,
      aired_from = excluded.aired_from,
      aired_to = excluded.aired_to,
      content_rating = excluded.content_rating,
      mal_score = excluded.mal_score,
      scored_by = excluded.scored_by,
      rank = excluded.rank,
      popularity = excluded.popularity,
      season = excluded.season,
      year = excluded.year,
      poster_url = excluded.poster_url,
      poster_url_large = excluded.poster_url_large,
      trailer_youtube_id = excluded.trailer_youtube_id,
      trailer_url = excluded.trailer_url,
      raw_json = excluded.raw_json,
      jikan_fetched_at = excluded.jikan_fetched_at,
      updated_at = excluded.updated_at`,
    [
      anime.mal_id,
      anime.title,
      anime.title_english,
      anime.title_japanese,
      anime.synopsis,
      anime.type,
      anime.source,
      anime.episodes,
      anime.duration,
      anime.status,
      anime.aired?.from ?? null,
      anime.aired?.to ?? null,
      anime.rating,
      anime.score,
      anime.scored_by,
      anime.rank,
      anime.popularity,
      anime.season,
      anime.year,
      anime.images?.jpg?.image_url ?? null,
      anime.images?.jpg?.large_image_url ?? null,
      anime.trailer?.youtube_id ?? null,
      anime.trailer?.url ?? null,
      JSON.stringify(anime),
      now,
      now,
      now,
    ],
  );

  for (const genre of anime.genres ?? []) {
    await db.execute(
      "INSERT INTO genres (mal_id, name) VALUES (?, ?) ON CONFLICT(mal_id) DO NOTHING",
      [genre.mal_id, genre.name],
    );
    await db.execute(
      `INSERT INTO anime_genres (anime_id, genre_id)
       SELECT ?, id FROM genres WHERE mal_id = ?
       ON CONFLICT DO NOTHING`,
      [anime.mal_id, genre.mal_id],
    );
  }

  for (const studio of anime.studios ?? []) {
    await db.execute(
      "INSERT INTO studios (mal_id, name) VALUES (?, ?) ON CONFLICT(mal_id) DO NOTHING",
      [studio.mal_id, studio.name],
    );
    await db.execute(
      `INSERT INTO anime_studios (anime_id, studio_id)
       SELECT ?, id FROM studios WHERE mal_id = ?
       ON CONFLICT DO NOTHING`,
      [anime.mal_id, studio.mal_id],
    );
  }
}
