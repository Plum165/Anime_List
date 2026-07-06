import { getDb } from "../client";
import type { CollectionRow, SeasonGroupCard } from "../types";

export async function getCollections(): Promise<CollectionRow[]> {
  const db = await getDb();
  return db.select<CollectionRow[]>(
    "SELECT * FROM collections ORDER BY sort_order ASC, created_at ASC",
  );
}

export async function getCollection(collectionId: number): Promise<CollectionRow | null> {
  const db = await getDb();
  const rows = await db.select<CollectionRow[]>(
    "SELECT * FROM collections WHERE id = ?",
    [collectionId],
  );
  return rows[0] ?? null;
}

export async function createCollection(name: string): Promise<number> {
  const db = await getDb();
  const result = await db.execute(
    "INSERT INTO collections (name) VALUES (?)",
    [name],
  );
  return result.lastInsertId as number;
}

export async function renameCollection(
  collectionId: number,
  name: string,
): Promise<void> {
  const db = await getDb();
  await db.execute(
    "UPDATE collections SET name = ?, updated_at = datetime('now') WHERE id = ?",
    [name, collectionId],
  );
}

export async function deleteCollection(collectionId: number): Promise<void> {
  const db = await getDb();
  await db.execute("DELETE FROM collections WHERE id = ?", [collectionId]);
}

export async function addItemToCollection(
  collectionId: number,
  seasonGroupId: number,
): Promise<void> {
  const db = await getDb();
  await db.execute(
    `INSERT INTO collection_items (collection_id, season_group_id)
     VALUES (?, ?)
     ON CONFLICT(collection_id, season_group_id) DO NOTHING`,
    [collectionId, seasonGroupId],
  );
}

export async function removeItemFromCollection(
  collectionId: number,
  seasonGroupId: number,
): Promise<void> {
  const db = await getDb();
  await db.execute(
    "DELETE FROM collection_items WHERE collection_id = ? AND season_group_id = ?",
    [collectionId, seasonGroupId],
  );
}

export async function getCollectionsForSeasonGroup(
  seasonGroupId: number,
): Promise<number[]> {
  const db = await getDb();
  const rows = await db.select<{ collection_id: number }[]>(
    "SELECT collection_id FROM collection_items WHERE season_group_id = ?",
    [seasonGroupId],
  );
  return rows.map((r) => r.collection_id);
}

export async function getCollectionItems(
  collectionId: number,
): Promise<SeasonGroupCard[]> {
  const db = await getDb();
  return db.select<SeasonGroupCard[]>(
    `
    SELECT
      sg.id AS id,
      sg.display_title AS display_title,
      sg.is_completed AS is_completed,
      sg.user_score AS user_score,
      sg.is_favorite AS is_favorite,
      a.poster_url AS poster_url,
      ac.local_path AS local_poster_path,
      a.mal_score AS mal_score,
      a.episodes AS episodes,
      a.year AS year,
      (SELECT COUNT(*) FROM season_group_members m WHERE m.season_group_id = sg.id) AS season_count
    FROM collection_items ci
    JOIN season_groups sg ON sg.id = ci.season_group_id
    LEFT JOIN anime a ON a.anime_id = sg.representative_anime_id
    LEFT JOIN artwork_cache ac ON ac.anime_id = a.anime_id AND ac.asset_type = 'poster' AND ac.status = 'downloaded'
    WHERE ci.collection_id = ?
    ORDER BY ci.sort_order ASC, ci.added_at ASC
  `,
    [collectionId],
  );
}

export interface CollectionWithPreview extends CollectionRow {
  item_count: number;
  preview_posters: string;
}

/** Collections with an item count and a small pipe-separated preview poster list, for the shelves view. */
export async function getCollectionsWithPreview(): Promise<CollectionWithPreview[]> {
  const db = await getDb();
  return db.select<CollectionWithPreview[]>(`
    SELECT
      c.*,
      (SELECT COUNT(*) FROM collection_items ci WHERE ci.collection_id = c.id) AS item_count,
      COALESCE((
        SELECT GROUP_CONCAT(COALESCE(ac.local_path, a.poster_url), '|')
        FROM (
          SELECT ci2.season_group_id
          FROM collection_items ci2
          WHERE ci2.collection_id = c.id
          ORDER BY ci2.sort_order ASC, ci2.added_at ASC
          LIMIT 4
        ) top
        JOIN season_groups sg ON sg.id = top.season_group_id
        LEFT JOIN anime a ON a.anime_id = sg.representative_anime_id
        LEFT JOIN artwork_cache ac ON ac.anime_id = a.anime_id AND ac.asset_type = 'poster' AND ac.status = 'downloaded'
      ), '') AS preview_posters
    FROM collections c
    ORDER BY c.sort_order ASC, c.created_at ASC
  `);
}
