import { AniListProvider } from "./providers/AniListProvider";
import { JikanProvider } from "./providers/JikanProvider";
import { ProviderManager } from "./ProviderManager";

const manager = new ProviderManager([new JikanProvider(), new AniListProvider()]);

export const metadataService = {
  searchAnime: (query: string, limit = 5) => manager.searchAnime(query, limit),
  getAnimeByMalId: (malId: number) => manager.getAnimeByMalId(malId),
  getAnimeByTitle: (title: string) => manager.getAnimeByTitle(title),
  getRecommendations: (malId: number) => manager.getRecommendations(malId),
};
