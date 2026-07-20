import { useCallback, useEffect, useState } from "react";
import {
  getSeasonGroupDetail,
  toggleFavorite as toggleFavoriteQuery,
  updateNotes as updateNotesQuery,
  updateTags as updateTagsQuery,
} from "../database/queries/seasonGroupQueries";
import { upsertAnime } from "../database/queries/animeQueries";
import { metadataService } from "../services/metadata/MetadataService";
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
    const fresh = await metadataService.getAnimeByMalId(detail.representativeAnime.anime_id);
    await upsertAnime(fresh);
    await refresh();
  }, [detail, refresh]);

  return { detail, loading, refresh, toggleFavorite, saveNotes, saveTags, refreshMetadata };
}
