import { save, open, ask } from "@tauri-apps/plugin-dialog";
import { copyFile, writeTextFile } from "@tauri-apps/plugin-fs";
import { appDataDir, join } from "@tauri-apps/api/path";
import { closeDb, getDb } from "../../database/client";
import { getExportData } from "../../database/queries/exportQueries";

const DB_FILENAME = "anime_vault.db";

async function getDbPath(): Promise<string> {
  const dir = await appDataDir();
  return join(dir, DB_FILENAME);
}

function todayStamp(): string {
  return new Date().toISOString().slice(0, 10);
}

export type BackupResult =
  | { status: "done"; path: string }
  | { status: "cancelled" };

/** Flushes WAL-mode data into the main file (so a plain file copy is
 * consistent), then lets the user save a copy wherever they want. */
export async function createBackup(): Promise<BackupResult> {
  const db = await getDb();
  await db.execute("PRAGMA wal_checkpoint(FULL);");

  const destination = await save({
    title: "Save Anime Vault Backup",
    defaultPath: `anime-vault-backup-${todayStamp()}.db`,
    filters: [{ name: "Anime Vault Backup", extensions: ["db"] }],
  });
  if (!destination) return { status: "cancelled" };

  const dbPath = await getDbPath();
  await copyFile(dbPath, destination);
  return { status: "done", path: destination };
}

export type RestoreResult =
  | { status: "done" }
  | { status: "cancelled" };

/** Overwrites the live database with a previously-created backup. Closes
 * the live connection first; the app must be restarted afterward since
 * tauri-plugin-sql's connection can't be safely hot-swapped mid-session. */
export async function restoreBackup(): Promise<RestoreResult> {
  const source = await open({
    title: "Select Anime Vault Backup",
    multiple: false,
    directory: false,
    filters: [{ name: "Anime Vault Backup", extensions: ["db"] }],
  });
  if (!source || Array.isArray(source)) return { status: "cancelled" };

  const confirmed = await ask(
    "This replaces your current library with the backup's contents. This cannot be undone. Continue?",
    { title: "Restore Backup", kind: "warning" },
  );
  if (!confirmed) return { status: "cancelled" };

  await closeDb();
  const dbPath = await getDbPath();
  await copyFile(source, dbPath);
  return { status: "done" };
}

export type ExportResult =
  | { status: "done"; path: string }
  | { status: "cancelled" };

/** Writes the full library (titles, watched/score, notes, tags) as a
 * portable JSON file — distinct from Backup, which copies the raw
 * database file. */
export async function exportLibrary(): Promise<ExportResult> {
  const destination = await save({
    title: "Export Library",
    defaultPath: `anime-vault-export-${todayStamp()}.json`,
    filters: [{ name: "JSON", extensions: ["json"] }],
  });
  if (!destination) return { status: "cancelled" };

  const data = await getExportData();
  await writeTextFile(destination, JSON.stringify(data, null, 2));
  return { status: "done", path: destination };
}
