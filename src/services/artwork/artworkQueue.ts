import { downloadArtwork } from "./artworkDownloader";
import {
  getBrokenCacheEntries,
  getMissingArtworkTargets,
} from "../../database/queries/artworkQueries";
import { exists, BaseDirectory } from "@tauri-apps/plugin-fs";

const CONCURRENCY = 3;

export type ArtworkProgressCallback = (info: {
  processed: number;
  total: number;
  currentTitle: string;
}) => void;

async function runPool(
  targets: { animeId: number; remoteUrl: string }[],
  onProgress?: ArtworkProgressCallback,
): Promise<void> {
  let index = 0;
  let processed = 0;

  async function worker(): Promise<void> {
    for (;;) {
      const current = index;
      index += 1;
      if (current >= targets.length) return;

      const target = targets[current];
      onProgress?.({
        processed,
        total: targets.length,
        currentTitle: String(target.animeId),
      });

      try {
        await downloadArtwork(target.animeId, target.remoteUrl);
      } catch (error) {
        console.error(`Failed to download artwork for anime ${target.animeId}`, error);
      }

      processed += 1;
      onProgress?.({ processed, total: targets.length, currentTitle: "" });
    }
  }

  const workers = Array.from({ length: Math.min(CONCURRENCY, targets.length) }, worker);
  await Promise.all(workers);
}

/** Downloads every representative anime's poster that isn't cached yet. */
export async function runArtworkDownloadQueue(
  onProgress?: ArtworkProgressCallback,
): Promise<void> {
  const targets = await getMissingArtworkTargets();
  await runPool(targets, onProgress);
}

/** Re-verifies every "downloaded" cache row's file still exists on disk, re-queuing any that don't. */
export async function repairArtworkCache(
  onProgress?: ArtworkProgressCallback,
): Promise<void> {
  const rows = await getBrokenCacheEntries();
  const broken: { animeId: number; remoteUrl: string }[] = [];

  for (const row of rows) {
    const fileExists = await exists(`artwork/${row.anime_id}.jpg`, {
      baseDir: BaseDirectory.AppLocalData,
    });
    if (!fileExists) {
      broken.push({ animeId: row.anime_id, remoteUrl: row.remote_url });
    }
  }

  // Also pick up anything that was never downloaded or previously failed.
  const missing = await getMissingArtworkTargets();
  const combined = [...broken, ...missing].filter(
    (target, i, arr) => arr.findIndex((t) => t.animeId === target.animeId) === i,
  );

  await runPool(combined, onProgress);
}
