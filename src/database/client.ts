import Database from "@tauri-apps/plugin-sql";

let dbPromise: Promise<Database> | null = null;

async function openDb(): Promise<Database> {
  const db = await Database.load("sqlite:anime_vault.db");
  // WAL mode + a busy timeout let SQLite retry internally on brief lock
  // contention (e.g. from cloud-sync agents like OneDrive touching the file)
  // instead of failing immediately with SQLITE_BUSY.
  await db.select("PRAGMA journal_mode = WAL;");
  await db.execute("PRAGMA busy_timeout = 5000;");
  return db;
}

export function getDb(): Promise<Database> {
  if (!dbPromise) {
    dbPromise = openDb();
  }
  return dbPromise;
}
