import {
  getAnimeFull as getJikanAnimeFull,
  getRecommendations as getJikanRecommendations,
  searchAnime as searchJikanAnime,
} from "../../jikan/client";
import { JikanError } from "../../jikan/types";
import { mapJikanAnime, mapJikanRecommendations } from "../mappers/jikanMapper";
import { MetadataProviderError } from "../types/AnimeMetadata";
import type { AnimeMetadata, AnimeRecommendationMetadata } from "../types/AnimeMetadata";
import type { MetadataProvider } from "./MetadataProvider";

export class JikanProvider implements MetadataProvider {
  readonly id = "jikan" as const;

  async searchAnime(query: string, limit = 5): Promise<AnimeMetadata[]> {
    try {
      return (await searchJikanAnime(query, limit)).map(mapJikanAnime);
    } catch (error) {
      throw this.mapError(error);
    }
  }

  async getAnimeByMalId(malId: number): Promise<AnimeMetadata | null> {
    try {
      return mapJikanAnime(await getJikanAnimeFull(malId));
    } catch (error) {
      throw this.mapError(error);
    }
  }

  async getAnimeByTitle(title: string): Promise<AnimeMetadata | null> {
    const results = await this.searchAnime(title, 1);
    return results[0] ?? null;
  }

  async getRecommendations(malId: number): Promise<AnimeRecommendationMetadata[]> {
    try {
      return mapJikanRecommendations(await getJikanRecommendations(malId));
    } catch (error) {
      throw this.mapError(error);
    }
  }

  private mapError(error: unknown): MetadataProviderError {
    if (error instanceof JikanError) {
      return new MetadataProviderError(error.message, this.id, error.retryable, error.status);
    }
    return new MetadataProviderError("Jikan metadata request failed.", this.id, true);
  }
}
