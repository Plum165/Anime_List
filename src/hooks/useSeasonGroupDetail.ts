import { useCallback, useEffect, useState } from "react";
import { getDb } from "../database/client";
import {
  addSeasonGroupMember,
  getSeasonGroupDetail,
  toggleFavorite as toggleFavoriteQuery,
  updateNotes as updateNotesQuery,
  updateTags as updateTagsQuery,
} from "../database/queries/seasonGroupQueries";
import { deleteAnimeRow, upsertAnime } from "../database/queries/animeQueries";
import { metadataService } from "../services/metadata/MetadataService";
import type { AnimeMetadata } from "../services/metadata/types/AnimeMetadata";
import type { SeasonGroupDetail } from "../database/types";

export function useSeasonGroupDetail(seasonGroupId: number | undefined) {
  const [detail, setDetail] = useState<SeasonGroupDetail | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!seasonGroupId) return;
    setLoading(true);
    setDetail(await getSeasonGroupDetail(seasonGroupId));
    setLoading(false);
  }, [seasonGroupId]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const toggleFavorite = useCallback(async () => {
    if (!seasonGroupId) return;
    await toggleFavoriteQuery(seasonGroupId);
    await refresh();
  }, [seasonGroupId, refresh]);

  const saveNotes = useCallback(
    async (notes: string) => {
      if (!seasonGroupId) return;
      await updateNotesQuery(seasonGroupId, notes);
    },
    [seasonGroupId],
  );

  const saveTags = useCallback(
    async (tags: string[]) => {
      if (!seasonGroupId) return;
      await updateTagsQuery(seasonGroupId, tags);
      await refresh();
    },
    [seasonGroupId, refresh],
  );

  const refreshMetadata = useCallback(async () => {
    if (!detail) return;
    const currentAnimeId = detail.representativeAnime.anime_id;
    const isOfflineEntry = currentAnimeId < 0;
    let fresh: AnimeMetadata;

    if (isOfflineEntry) {
      fresh = await metadataService.getAnimeByTitle(detail.display_title);
    } else {
      try {
        fresh = await metadataService.getAnimeByMalId(currentAnimeId);
      } catch {
        fresh = await metadataService.getAnimeByTitle(
          detail.representativeAnime.title_english ||
            detail.representativeAnime.title ||
            detail.display_title,
        );
      }
    }

    await upsertAnime(fresh);

    if (isOfflineEntry) {
      const db = await getDb();
      await db.execute(
        "DELETE FROM season_group_members WHERE season_group_id = ? AND anime_id = ?",
        [detail.id, currentAnimeId],
      );
      await addSeasonGroupMember({
        seasonGroupId: detail.id,
        animeId: fresh.malId,
        sequenceOrder: 0,
        relationToPrevious: null,
      });
      await db.execute(
        "UPDATE season_groups SET representative_anime_id = ?, display_title = ?, updated_at = datetime('now') WHERE id = ?",
        [fresh.malId, fresh.titleEnglish || fresh.title, detail.id],
      );
      await deleteAnimeRow(currentAnimeId);
    }

    await refresh();
  }, [detail, refresh]);

  return { detail, loading, refresh, toggleFavorite, saveNotes, saveTags, refreshMetadata };
}
