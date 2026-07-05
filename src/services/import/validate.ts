import type { ParsedRow } from "./parseSpreadsheet";

export interface ValidationResult {
  errors: string[];
  warnings: string[];
  duplicateTitles: string[];
}

/** Pure, pre-network validation of parsed rows before any Jikan calls are made. */
export function validateParsedRows(rows: ParsedRow[]): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (rows.length === 0) {
    errors.push(
      "No rows found. Make sure the file has an 'Anime name' column with data.",
    );
  }

  const titleCounts = new Map<string, number>();
  for (const row of rows) {
    const key = row.title.trim().toLowerCase();
    titleCounts.set(key, (titleCounts.get(key) ?? 0) + 1);
  }

  const duplicateTitles = [...titleCounts.entries()]
    .filter(([, count]) => count > 1)
    .map(([title]) => title);

  if (duplicateTitles.length > 0) {
    warnings.push(
      `${duplicateTitles.length} duplicate title(s) found in the file — they may resolve to the same library entry.`,
    );
  }

  return { errors, warnings, duplicateTitles };
}
