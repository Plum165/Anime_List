import { useEffect, useState } from "react";
import { openUrl } from "@tauri-apps/plugin-opener";
import { SectionTitle } from "../ui/SectionTitle";
import {
  getCachedRecommendations,
  saveRecommendations,
} from "../../database/queries/recommendationsQueries";
import { metadataService } from "../../services/metadata/MetadataService";
import type { RecommendationRow } from "../../database/types";

interface RecommendationsRowProps {
  animeId: number;
}

export function RecommendationsRow({ animeId }: RecommendationsRowProps) {
  const [recommendations, setRecommendations] = useState<RecommendationRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      let cached = await getCachedRecommendations(animeId);
      if (cached.length === 0) {
        try {
          const fetched = await metadataService.getRecommendations(animeId);
          if (fetched.length > 0) {
            await saveRecommendations(animeId, fetched);
            cached = await getCachedRecommendations(animeId);
          }
        } catch (error) {
          console.error(`Failed to fetch recommendations for anime ${animeId}`, error);
        }
      }
      if (!cancelled) {
        setRecommendations(cached);
        setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [animeId]);

  if (!loading && recommendations.length === 0) return null;

  return (
    <div className="space-y-3">
      <SectionTitle title="Recommendations" />
      <div className="flex gap-3 overflow-x-auto pb-2">
        {recommendations.map((rec) => (
          <button
            key={rec.recommended_mal_id}
            onClick={() =>
              openUrl(`https://myanimelist.net/anime/${rec.recommended_mal_id}`)
            }
            className="w-32 shrink-0 overflow-hidden rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-elevated)] text-left transition-colors hover:bg-[var(--color-bg-overlay)]"
          >
            <div className="aspect-[2/3] w-full bg-[var(--color-bg-overlay)]">
              {rec.recommended_poster_url && (
                <img
                  src={rec.recommended_poster_url}
                  alt={rec.recommended_title}
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
              )}
            </div>
            <p className="truncate p-2 text-xs font-medium text-[var(--color-text-primary)]">
              {rec.recommended_title}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
}
