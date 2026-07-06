import { getDb } from "../client";

export async function getDatabaseSizeBytes(): Promise<number> {
  const db = await getDb();
  const rows = await db.select<{ page_count: number }[]>("PRAGMA page_count");
  const sizeRows = await db.select<{ page_size: number }[]>("PRAGMA page_size");
  const pageCount = rows[0]?.page_count ?? 0;
  const pageSize = sizeRows[0]?.page_size ?? 0;
  return pageCount * pageSize;
}
