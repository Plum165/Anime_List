import { getDb } from "../client";
import type { ArtworkCacheRow, ArtworkCacheStatus } from "../types";

export async function getArtworkCacheRow(
  animeId: number,
  assetType = "poster",
): Promise<ArtworkCacheRow | null> {
  const db = await getDb();
  const rows = await db.select<ArtworkCacheRow[]>(
    "SELECT * FROM artwork_cache WHERE anime_id = ? AND asset_type = ?",
    [animeId, assetType],
  );
  return rows[0] ?? null;
}

export async function upsertArtworkCache(params: {
  animeId: number;
  assetType?: string;
  remoteUrl: string;
  localPath?: string | null;
  fileSizeBytes?: number | null;
  status: ArtworkCacheStatus;
  errorMessage?: string | null;
}): Promise<void> {
  const db = await getDb();
  const assetType = params.assetType ?? "poster";
  await db.execute(
    `INSERT INTO artwork_cache (anime_id, asset_type, remote_url, local_path, file_size_bytes, status, error_message, downloaded_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, CASE WHEN ? = 'downloaded' THEN datetime('now') ELSE NULL END)
     ON CONFLICT(anime_id, asset_type) DO UPDATE SET
       remote_url = excluded.remote_url,
       local_path = excluded.local_path,
       file_size_bytes = excluded.file_size_bytes,
       status = excluded.status,
       error_message = excluded.error_message,
       downloaded_at = excluded.downloaded_at`,
    [
      params.animeId,
      assetType,
      params.remoteUrl,
      params.localPath ?? null,
      params.fileSizeBytes ?? null,
      params.status,
      params.errorMessage ?? null,
      params.status,
    ],
  );
}

/** Every representative anime that still needs a poster downloaded. */
export async function getMissingArtworkTargets(): Promise<
  { animeId: number; remoteUrl: string }[]
> {
  const db = await getDb();
  return db.select<{ animeId: number; remoteUrl: string }[]>(`
    SELECT a.anime_id AS animeId, a.poster_url AS remoteUrl
    FROM season_groups sg
    JOIN anime a ON a.anime_id = sg.representative_anime_id
    LEFT JOIN artwork_cache ac ON ac.anime_id = a.anime_id AND ac.asset_type = 'poster'
    WHERE a.poster_url IS NOT NULL
      AND (ac.id IS NULL OR ac.status != 'downloaded')
  `);
}

export async function getBrokenCacheEntries(): Promise<ArtworkCacheRow[]> {
  const db = await getDb();
  return db.select<ArtworkCacheRow[]>(
    "SELECT * FROM artwork_cache WHERE status = 'downloaded'",
  );
}

export async function getCacheStats(): Promise<{
  count: number;
  totalBytes: number;
}> {
  const db = await getDb();
  const rows = await db.select<{ count: number; totalBytes: number | null }[]>(
    "SELECT COUNT(*) as count, SUM(file_size_bytes) as totalBytes FROM artwork_cache WHERE status = 'downloaded'",
  );
  return {
    count: rows[0]?.count ?? 0,
    totalBytes: rows[0]?.totalBytes ?? 0,
  };
}

export async function clearArtworkCache(): Promise<void> {
  const db = await getDb();
  await db.execute("DELETE FROM artwork_cache");
}
