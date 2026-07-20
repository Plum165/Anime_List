import { getDb } from "../../database/client";
import {
  createManualAnimeRow,
  deleteAnimeRow,
  getNextSyntheticAnimeId,
  updateManualAnimeRow,
} from "../../database/queries/animeQueries";
import {
  createSeasonGroup,
  deleteSeasonGroup,
  addSeasonGroupMember,
  updateNotes,
  updateWatchStatus,
} from "../../database/queries/seasonGroupQueries";
import { metadataService } from "../metadata/MetadataService";
import {
  walkSeasonChain,
  resolveSeasonGroup,
  resolveSingleAnimeSeasonGroup,
} from "../jikan/seasonChain";
import type { WatchStatus, SeasonGroupRow } from "../../database/types";

export interface ManualEntryInput {
  title: string;
  watchStatus: WatchStatus;
  score: number | null;
  episodes: number | null;
  notes: string | null;
}

/** A bare, offline manual entry — no Jikan match, no poster/genres. */
export async function createManualAnimeEntry(
  input: ManualEntryInput,
): Promise<{ seasonGroupId: number }> {
  const animeId = await getNextSyntheticAnimeId();
  await createManualAnimeRow({
    animeId,
    title: input.title,
    episodes: input.episodes,
  });

  const seasonGroupId = await createSeasonGroup({
    displayTitle: input.title,
    representativeAnimeId: animeId,
    watchStatus: input.watchStatus,
    userScore: input.score,
    notes: input.notes,
  });
  await addSeasonGroupMember({
    seasonGroupId,
    animeId,
    sequenceOrder: 0,
    relationToPrevious: null,
  });

  return { seasonGroupId };
}

/** Reuses the same season-chain walk the import pipeline uses, so a
 * MAL-matched manual add gets full multi-season grouping and dedupes
 * against an already-imported entry for free. */
export async function createMatchedAnimeEntry(
  malId: number,
  input: Omit<ManualEntryInput, "title" | "episodes">,
  groupRelatedSeasons = true,
): Promise<{ seasonGroupId: number; isDuplicate: boolean }> {
  if (!groupRelatedSeasons) {
    const anime = await metadataService.getAnimeByMalId(malId);
    const result = await resolveSingleAnimeSeasonGroup(anime, {
      watchStatus: input.watchStatus,
      userScore: input.score,
    });

    if (input.notes) {
      await updateNotes(result.seasonGroupId, input.notes);
    }

    return result;
  }

  const walked = await walkSeasonChain(malId, new Set());
  if (!walked) {
    throw new Error("Could not resolve this anime's season chain.");
  }

  const { seasonGroupId, isDuplicate } = await resolveSeasonGroup(walked.chain, walked.relations, {
    watchStatus: input.watchStatus,
    userScore: input.score,
  });

  if (input.notes) {
    await updateNotes(seasonGroupId, input.notes);
  }

  return { seasonGroupId, isDuplicate };
}

export interface AnimeEntryUpdate {
  watchStatus: WatchStatus;
  score: number | null;
  notes: string | null;
  title?: string;
  episodes?: number | null;
}

/** `title`/`episodes` only ever apply to synthetic (manually-created)
 * entries — real MAL-matched anime treat those as canonical Jikan data,
 * editable only via "Refresh metadata", not this form. */
export async function updateAnimeEntry(
  seasonGroupId: number,
  representativeAnimeId: number,
  update: AnimeEntryUpdate,
): Promise<void> {
  const db = await getDb();

  await updateWatchStatus(seasonGroupId, update.watchStatus);
  await db.execute(
    "UPDATE season_groups SET user_score = ?, updated_at = datetime('now') WHERE id = ?",
    [update.score, seasonGroupId],
  );
  if (update.notes != null) {
    await updateNotes(seasonGroupId, update.notes);
  }

  const isSynthetic = representativeAnimeId < 0;
  if (isSynthetic && update.title !== undefined) {
    await updateManualAnimeRow(representativeAnimeId, {
      title: update.title,
      episodes: update.episodes ?? null,
    });
    await db.execute(
      "UPDATE season_groups SET display_title = ? WHERE id = ?",
      [update.title, seasonGroupId],
    );
  }
}

/** Deletes the season group; additionally deletes the underlying `anime`
 * row only if it's a synthetic (manually-created) entry — real MAL cache
 * rows are never deleted, since other season groups or future imports may
 * still reference them. */
export async function deleteAnimeEntry(seasonGroupId: number): Promise<void> {
  const db = await getDb();
  const rows = await db.select<SeasonGroupRow[]>(
    "SELECT * FROM season_groups WHERE id = ?",
    [seasonGroupId],
  );
  const group = rows[0];

  await deleteSeasonGroup(seasonGroupId);

  if (group?.representative_anime_id != null && group.representative_anime_id < 0) {
    await deleteAnimeRow(group.representative_anime_id);
  }
}
