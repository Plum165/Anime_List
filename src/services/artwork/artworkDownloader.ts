import { BaseDirectory, exists, mkdir, remove, writeFile } from "@tauri-apps/plugin-fs";
import { convertFileSrc } from "@tauri-apps/api/core";
import {
  getArtworkCacheRow,
  upsertArtworkCache,
} from "../../database/queries/artworkQueries";
import { appLocalDataDir, join } from "@tauri-apps/api/path";

const ARTWORK_DIR = "artwork";

function artworkFileName(animeId: number): string {
  return `${ARTWORK_DIR}/${animeId}.jpg`;
}

async function ensureArtworkDir(): Promise<void> {
  const dirExists = await exists(ARTWORK_DIR, { baseDir: BaseDirectory.AppLocalData });
  if (!dirExists) {
    await mkdir(ARTWORK_DIR, { baseDir: BaseDirectory.AppLocalData, recursive: true });
  }
}

async function toLocalAssetUrl(relativePath: string): Promise<string> {
  const baseDir = await appLocalDataDir();
  const fullPath = await join(baseDir, relativePath);
  return convertFileSrc(fullPath);
}

/** Downloads one anime's poster to local disk and records it in artwork_cache. */
export async function downloadArtwork(
  animeId: number,
  remoteUrl: string,
): Promise<string> {
  try {
    await ensureArtworkDir();
    const response = await fetch(remoteUrl);
    if (!response.ok) {
      throw new Error(`Failed to fetch artwork: ${response.status}`);
    }
    const buffer = new Uint8Array(await response.arrayBuffer());
    const relativePath = artworkFileName(animeId);
    await writeFile(relativePath, buffer, { baseDir: BaseDirectory.AppLocalData });
    const localPath = await toLocalAssetUrl(relativePath);

    await upsertArtworkCache({
      animeId,
      remoteUrl,
      localPath,
      fileSizeBytes: buffer.byteLength,
      status: "downloaded",
    });

    return localPath;
  } catch (error) {
    await upsertArtworkCache({
      animeId,
      remoteUrl,
      status: "failed",
      errorMessage: error instanceof Error ? error.message : "Unknown error",
    });
    throw error;
  }
}

/** Returns a locally-cached asset URL if present and the file still exists, else null. */
export async function getCachedArtworkUrl(animeId: number): Promise<string | null> {
  const row = await getArtworkCacheRow(animeId);
  if (!row || row.status !== "downloaded" || !row.local_path) return null;

  const fileExists = await exists(artworkFileName(animeId), {
    baseDir: BaseDirectory.AppLocalData,
  });
  return fileExists ? row.local_path : null;
}

export async function deleteCachedArtwork(animeId: number): Promise<void> {
  const relativePath = artworkFileName(animeId);
  const fileExists = await exists(relativePath, { baseDir: BaseDirectory.AppLocalData });
  if (fileExists) {
    await remove(relativePath, { baseDir: BaseDirectory.AppLocalData });
  }
}
