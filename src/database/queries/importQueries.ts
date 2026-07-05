import { getDb } from "../client";
import type {
  ImportJobRow,
  ImportRowChainStatus,
  ImportRowMatchStatus,
  ImportRowRow,
} from "../types";
import type { ParsedRow } from "../../services/import/parseSpreadsheet";

export async function createImportJob(
  sourceFilename: string,
  totalRows: number,
): Promise<number> {
  const db = await getDb();
  const result = await db.execute(
    `INSERT INTO import_jobs (source_filename, status, total_rows, started_at, current_step)
     VALUES (?, 'matching', ?, datetime('now'), 'matching')`,
    [sourceFilename, totalRows],
  );
  return result.lastInsertId as number;
}

export async function bulkInsertImportRows(
  importJobId: number,
  rows: ParsedRow[],
): Promise<void> {
  const db = await getDb();
  for (const row of rows) {
    await db.execute(
      `INSERT INTO import_rows (import_job_id, row_index, source_title, source_watched, source_rating)
       VALUES (?, ?, ?, ?, ?)`,
      [
        importJobId,
        row.rowIndex,
        row.title,
        row.watched === null ? null : row.watched ? 1 : 0,
        row.rating,
      ],
    );
  }
}

export async function getImportJob(
  importJobId: number,
): Promise<ImportJobRow | null> {
  const db = await getDb();
  const rows = await db.select<ImportJobRow[]>(
    "SELECT * FROM import_jobs WHERE id = ?",
    [importJobId],
  );
  return rows[0] ?? null;
}

export async function getImportRows(
  importJobId: number,
): Promise<ImportRowRow[]> {
  const db = await getDb();
  return db.select<ImportRowRow[]>(
    "SELECT * FROM import_rows WHERE import_job_id = ? ORDER BY row_index ASC",
    [importJobId],
  );
}

/** The entire "what's left to do" query — resumable from any point. */
export async function getUnresolvedImportRows(
  importJobId: number,
): Promise<ImportRowRow[]> {
  const db = await getDb();
  return db.select<ImportRowRow[]>(
    `SELECT * FROM import_rows
     WHERE import_job_id = ?
       AND (
         match_status = 'pending'
         OR (match_status IN ('matched', 'ambiguous') AND season_chain_status != 'done')
       )
     ORDER BY row_index ASC`,
    [importJobId],
  );
}

export async function updateImportRowMatch(params: {
  rowId: number;
  matchStatus: ImportRowMatchStatus;
  matchedMalId: number | null;
  matchedTitle: string | null;
  matchScore: number | null;
}): Promise<void> {
  const db = await getDb();
  await db.execute(
    `UPDATE import_rows SET
       match_status = ?, matched_mal_id = ?, matched_title = ?, match_score = ?,
       updated_at = datetime('now')
     WHERE id = ?`,
    [
      params.matchStatus,
      params.matchedMalId,
      params.matchedTitle,
      params.matchScore,
      params.rowId,
    ],
  );
}

export async function updateImportRowChain(params: {
  rowId: number;
  chainStatus: ImportRowChainStatus;
  seasonGroupId?: number | null;
  errorMessage?: string | null;
  incrementRetry?: boolean;
}): Promise<void> {
  const db = await getDb();
  await db.execute(
    `UPDATE import_rows SET
       season_chain_status = ?,
       season_group_id = COALESCE(?, season_group_id),
       error_message = ?,
       retry_count = retry_count + ?,
       updated_at = datetime('now')
     WHERE id = ?`,
    [
      params.chainStatus,
      params.seasonGroupId ?? null,
      params.errorMessage ?? null,
      params.incrementRetry ? 1 : 0,
      params.rowId,
    ],
  );
}

export async function updateImportRowMatchStatusOnly(
  rowId: number,
  matchStatus: ImportRowMatchStatus,
): Promise<void> {
  const db = await getDb();
  await db.execute(
    "UPDATE import_rows SET match_status = ?, updated_at = datetime('now') WHERE id = ?",
    [matchStatus, rowId],
  );
}

export async function updateImportJobProgress(
  importJobId: number,
): Promise<void> {
  const db = await getDb();
  await db.execute(
    `UPDATE import_jobs SET
       matched_rows = (SELECT COUNT(*) FROM import_rows WHERE import_job_id = ? AND match_status IN ('matched', 'ambiguous')),
       unmatched_rows = (SELECT COUNT(*) FROM import_rows WHERE import_job_id = ? AND match_status = 'unmatched'),
       imported_rows = (SELECT COUNT(*) FROM import_rows WHERE import_job_id = ? AND season_chain_status = 'done')
     WHERE id = ?`,
    [importJobId, importJobId, importJobId, importJobId],
  );
}

export async function completeImportJob(importJobId: number): Promise<void> {
  const db = await getDb();
  await db.execute(
    `UPDATE import_jobs SET status = 'completed', current_step = 'summary', completed_at = datetime('now') WHERE id = ?`,
    [importJobId],
  );
}

export async function setImportJobStatus(
  importJobId: number,
  status: string,
): Promise<void> {
  const db = await getDb();
  await db.execute("UPDATE import_jobs SET status = ? WHERE id = ?", [
    status,
    importJobId,
  ]);
}
