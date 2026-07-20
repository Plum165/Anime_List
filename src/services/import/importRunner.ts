import {
  getImportRows,
  getUnresolvedImportRows,
  updateImportJobProgress,
  updateImportRowChain,
  updateImportRowMatch,
} from "../../database/queries/importQueries";
import { upsertAnime } from "../../database/queries/animeQueries";
import {
  resolveSeasonGroup,
  resolveSingleAnimeSeasonGroup,
  walkSeasonChain,
} from "../jikan/seasonChain";
import { metadataService } from "../metadata/MetadataService";
import type { ImportRowRow, WatchStatus } from "../../database/types";

export type ImportProgressCallback = (info: {
  processed: number;
  total: number;
  currentTitle: string;
}) => void;

function normalizeTitle(title: string): string {
  return title.trim().toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

/** Cheap normalized-edit-distance similarity in [0, 1]; used only to flag low-confidence matches. */
function titleSimilarity(a: string, b: string): number {
  const s1 = normalizeTitle(a);
  const s2 = normalizeTitle(b);
  if (s1 === s2) return 1;
  if (s1.length === 0 || s2.length === 0) return 0;

  const rows = s1.length + 1;
  const cols = s2.length + 1;
  const dist: number[][] = Array.from({ length: rows }, () =>
    new Array<number>(cols).fill(0),
  );
  for (let i = 0; i < rows; i += 1) dist[i][0] = i;
  for (let j = 0; j < cols; j += 1) dist[0][j] = j;
  for (let i = 1; i < rows; i += 1) {
    for (let j = 1; j < cols; j += 1) {
      const cost = s1[i - 1] === s2[j - 1] ? 0 : 1;
      dist[i][j] = Math.min(
        dist[i - 1][j] + 1,
        dist[i][j - 1] + 1,
        dist[i - 1][j - 1] + cost,
      );
    }
  }
  const maxLen = Math.max(s1.length, s2.length);
  return 1 - dist[rows - 1][cols - 1] / maxLen;
}

const AMBIGUOUS_THRESHOLD = 0.6;

/** Step 3 (Match): searches Jikan for every pending row and persists match status. */
export async function runMatchingPhase(
  importJobId: number,
  onProgress?: ImportProgressCallback,
): Promise<void> {
  const rows = (await getImportRows(importJobId)).filter(
    (row) => row.match_status === "pending",
  );

  let processed = 0;
  for (const row of rows) {
    onProgress?.({ processed, total: rows.length, currentTitle: row.source_title });

    try {
      const results = await metadataService.searchAnime(row.source_title, 5);
      if (results.length === 0) {
        await updateImportRowMatch({
          rowId: row.id,
          matchStatus: "unmatched",
          matchedMalId: null,
          matchedTitle: null,
          matchScore: null,
        });
      } else {
        const top = results[0];
        await upsertAnime(top);
        const score = titleSimilarity(row.source_title, top.title);
        await updateImportRowMatch({
          rowId: row.id,
          matchStatus: score >= AMBIGUOUS_THRESHOLD ? "matched" : "ambiguous",
          matchedMalId: top.malId,
          matchedTitle: top.title,
          matchScore: score,
        });
      }
    } catch (error) {
      await updateImportRowMatch({
        rowId: row.id,
        matchStatus: "unmatched",
        matchedMalId: null,
        matchedTitle: null,
        matchScore: null,
      });
      console.error(`Failed to search for "${row.source_title}"`, error);
    }

    processed += 1;
    await updateImportJobProgress(importJobId);
  }

  onProgress?.({ processed, total: rows.length, currentTitle: "" });
}

async function importOneRow(
  row: ImportRowRow,
  visited: Set<number>,
  groupRelatedSeasons: boolean,
): Promise<void> {
  if (!row.matched_mal_id) return;

  const userData: { watchStatus: WatchStatus; userScore: number | null } = {
    watchStatus: row.source_watched === 1 ? "completed" : "plan_to_watch",
    userScore: row.source_rating,
  };

  let seasonGroupId: number;

  if (!groupRelatedSeasons) {
    const anime = await metadataService.getAnimeByMalId(row.matched_mal_id);
    const result = await resolveSingleAnimeSeasonGroup(anime, userData);
    seasonGroupId = result.seasonGroupId;
  } else {
    const walked = await walkSeasonChain(row.matched_mal_id, visited);
    const chain = walked?.chain ?? [];
    const relations = walked?.relations ?? [];

    if (chain.length === 0) {
      // Already visited by an earlier row in this run; re-walk without the
      // shared visited set so this row still resolves to the right group.
      const solo = await walkSeasonChain(row.matched_mal_id, new Set());
      if (!solo) {
        await updateImportRowChain({
          rowId: row.id,
          chainStatus: "error",
          errorMessage: "Season chain could not be resolved.",
          incrementRetry: true,
        });
        return;
      }
      chain.push(...solo.chain);
      relations.push(...solo.relations);
    }

    const result = await resolveSeasonGroup(chain, relations, userData);
    seasonGroupId = result.seasonGroupId;
  }

  await updateImportRowChain({
    rowId: row.id,
    chainStatus: "done",
    seasonGroupId,
  });
}

/** Step 4 (Import): walks season chains and writes season_groups for every resolvable row. */
export async function runImportPhase(
  importJobId: number,
  groupRelatedSeasons: boolean,
  onProgress?: ImportProgressCallback,
): Promise<void> {
  const rows = (await getUnresolvedImportRows(importJobId)).filter(
    (row) => row.match_status === "matched" || row.match_status === "ambiguous",
  );

  const visited = new Set<number>();
  let processed = 0;

  for (const row of rows) {
    onProgress?.({ processed, total: rows.length, currentTitle: row.source_title });

    try {
      await importOneRow(row, visited, groupRelatedSeasons);
    } catch (error) {
      await updateImportRowChain({
        rowId: row.id,
        chainStatus: "error",
        errorMessage: error instanceof Error ? error.message : "Unknown error",
        incrementRetry: true,
      });
      console.error(`Failed to import "${row.source_title}"`, error);
    }

    processed += 1;
    await updateImportJobProgress(importJobId);
  }

  onProgress?.({ processed, total: rows.length, currentTitle: "" });
}
