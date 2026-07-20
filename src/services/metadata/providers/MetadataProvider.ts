import type {
  AnimeMetadata,
  AnimeRecommendationMetadata,
  MetadataProviderId,
} from "../types/AnimeMetadata";

export interface MetadataProvider {
  id: MetadataProviderId;
  searchAnime(query: string, limit?: number): Promise<AnimeMetadata[]>;
  getAnimeByMalId(malId: number): Promise<AnimeMetadata | null>;
  getAnimeByTitle(title: string): Promise<AnimeMetadata | null>;
  getSeasonalAnime?(): Promise<AnimeMetadata[]>;
  getRecommendations?(malId: number): Promise<AnimeRecommendationMetadata[]>;
  getCharacters?(malId: number): Promise<unknown[]>;
  getRelations?(malId: number): Promise<AnimeMetadata["relations"]>;
}
