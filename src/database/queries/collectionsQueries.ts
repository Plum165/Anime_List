import { getDb } from "../client";
import type { CollectionRow } from "../types";

export async function getCollections(): Promise<CollectionRow[]> {
  const db = await getDb();
  return db.select<CollectionRow[]>(
    "SELECT * FROM collections ORDER BY sort_order ASC, created_at ASC",
  );
}

export async function createCollection(name: string): Promise<number> {
  const db = await getDb();
  const result = await db.execute(
    "INSERT INTO collections (name) VALUES (?)",
    [name],
  );
  return result.lastInsertId as number;
}
