import { MetadataProviderError } from "./types/AnimeMetadata";
import type { AnimeMetadata, AnimeRecommendationMetadata } from "./types/AnimeMetadata";
import type { MetadataProvider } from "./providers/MetadataProvider";

type ProviderTask<T> = (provider: MetadataProvider) => Promise<T>;

interface ProviderHealth {
  failures: number;
  lastFailureAt: number | null;
  lastSuccessAt: number | null;
}

export class ProviderManager {
  private readonly health = new Map<string, ProviderHealth>();

  constructor(private readonly providers: MetadataProvider[]) {}

  searchAnime(query: string, limit = 5): Promise<AnimeMetadata[]> {
    return this.runWithFallback("searchAnime", (provider) => provider.searchAnime(query, limit), {
      treatEmptyAsFailure: true,
    });
  }

  getAnimeByMalId(malId: number): Promise<AnimeMetadata> {
    return this.runWithFallback("getAnimeByMalId", async (provider) => {
      const result = await provider.getAnimeByMalId(malId);
      if (!result) throw new MetadataProviderError("Provider returned no metadata.", provider.id, true);
      return result;
    });
  }

  getAnimeByTitle(title: string): Promise<AnimeMetadata> {
    return this.runWithFallback("getAnimeByTitle", async (provider) => {
      const result = await provider.getAnimeByTitle(title);
      if (!result) throw new MetadataProviderError("Provider returned no metadata.", provider.id, true);
      return result;
    });
  }

  getRecommendations(malId: number): Promise<AnimeRecommendationMetadata[]> {
    return this.runWithFallback(
      "getRecommendations",
      async (provider) => provider.getRecommendations?.(malId) ?? [],
      { treatEmptyAsFailure: true },
    );
  }

  private async runWithFallback<T>(
    operation: string,
    task: ProviderTask<T>,
    options: { treatEmptyAsFailure?: boolean } = {},
  ): Promise<T> {
    const errors: unknown[] = [];

    for (const provider of this.providers) {
      const startedAt = performance.now();
      try {
        const result = await task(provider);
        if (options.treatEmptyAsFailure && Array.isArray(result) && result.length === 0) {
          throw new MetadataProviderError("Provider returned no results.", provider.id, true);
        }
        this.recordSuccess(provider.id);
        this.log(operation, provider.id, startedAt, "success", errors.length > 0);
        return result;
      } catch (error) {
        errors.push(error);
        this.recordFailure(provider.id);
        this.log(operation, provider.id, startedAt, "failure", errors.length > 1, error);
      }
    }

    throw new Error(
      "All metadata providers failed. Please check your internet connection and try again later.",
    );
  }

  private recordSuccess(providerId: string): void {
    const previous = this.health.get(providerId) ?? {
      failures: 0,
      lastFailureAt: null,
      lastSuccessAt: null,
    };
    this.health.set(providerId, {
      failures: 0,
      lastFailureAt: previous.lastFailureAt,
      lastSuccessAt: Date.now(),
    });
  }

  private recordFailure(providerId: string): void {
    const previous = this.health.get(providerId) ?? {
      failures: 0,
      lastFailureAt: null,
      lastSuccessAt: null,
    };
    this.health.set(providerId, {
      failures: previous.failures + 1,
      lastFailureAt: Date.now(),
      lastSuccessAt: previous.lastSuccessAt,
    });
  }

  private log(
    operation: string,
    providerId: string,
    startedAt: number,
    result: "success" | "failure",
    fallbackUsed: boolean,
    error?: unknown,
  ): void {
    console.info("[metadata]", {
      operation,
      provider: providerId,
      durationMs: Math.round(performance.now() - startedAt),
      result,
      fallbackUsed,
      health: this.health.get(providerId),
      error: error instanceof Error ? error.message : undefined,
    });
  }
}
