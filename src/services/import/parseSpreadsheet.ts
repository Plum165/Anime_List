import * as XLSX from "xlsx";

export interface ParsedRow {
  rowIndex: number;
  title: string;
  watched: boolean | null;
  rating: number | null;
}

function normalizeHeader(header: string): string {
  return header.trim().toLowerCase();
}

function coerceWatched(value: unknown): boolean | null {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return value !== 0;
  const normalized = String(value).trim().toLowerCase();
  if (["1", "true", "yes"].includes(normalized)) return true;
  if (["0", "false", "no"].includes(normalized)) return false;
  return null;
}

function coerceRating(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const num = Number(value);
  if (!Number.isFinite(num) || num < 1 || num > 10) return null;
  return num;
}

/** Parses a MyAnimeList-style export (.xlsx or .csv) with Anime name / Watched / Rating columns. */
export async function parseSpreadsheetFile(file: File): Promise<ParsedRow[]> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: "array" });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const records = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    defval: null,
  });

  const rows: ParsedRow[] = [];

  records.forEach((record, index) => {
    let titleKey: string | undefined;
    let watchedKey: string | undefined;
    let ratingKey: string | undefined;

    for (const key of Object.keys(record)) {
      const normalized = normalizeHeader(key);
      if (normalized.includes("name") || normalized.includes("title")) {
        titleKey = key;
      } else if (normalized.includes("watch")) {
        watchedKey = key;
      } else if (normalized.includes("rat")) {
        ratingKey = key;
      }
    }

    const title = titleKey ? String(record[titleKey] ?? "").trim() : "";
    if (!title) return;

    rows.push({
      rowIndex: index,
      title,
      watched: watchedKey ? coerceWatched(record[watchedKey]) : null,
      rating: ratingKey ? coerceRating(record[ratingKey]) : null,
    });
  });

  return rows;
}
