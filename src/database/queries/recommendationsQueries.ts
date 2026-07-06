import { getDb } from "../client";
import type { RecommendationRow } from "../types";
import type { JikanRecommendationEntry } from "../../services/jikan/types";

export async function getCachedRecommendations(
  animeId: number,
): Promise<RecommendationRow[]> {
  const db = await getDb();
  return db.select<RecommendationRow[]>(
    "SELECT * FROM anime_recommendations WHERE anime_id = ? ORDER BY votes DESC",
    [animeId],
  );
}

export async function saveRecommendations(
  animeId: number,
  recommendations: JikanRecommendationEntry[],
): Promise<void> {
  const db = await getDb();
  for (const rec of recommendations) {
    await db.execute(
      `INSERT INTO anime_recommendations (anime_id, recommended_mal_id, recommended_title, recommended_poster_url, votes, fetched_at)
       VALUES (?, ?, ?, ?, ?, datetime('now'))
       ON CONFLICT(anime_id, recommended_mal_id) DO UPDATE SET
         recommended_title = excluded.recommended_title,
         recommended_poster_url = excluded.recommended_poster_url,
         votes = excluded.votes,
         fetched_at = excluded.fetched_at`,
      [
        animeId,
        rec.entry.mal_id,
        rec.entry.title,
        rec.entry.images.jpg.image_url,
        rec.votes,
      ],
    );
  }
}
