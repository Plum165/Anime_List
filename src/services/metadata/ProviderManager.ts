import { MetadataProviderError } from "./types/AnimeMetadata";
import type { AnimeMetadata, AnimeRecommendationMetadata } from "./types/AnimeMetadata";
import type { MetadataProvider } from "./providers/MetadataProvider";

type ProviderTask<T> = (provider: MetadataProvider) => Promise<T>;
const PROVIDER_TIMEOUT_MS = 10_000;
const ALL_PROVIDERS_COOLDOWN_MS = 60_000;

interface ProviderHealth {
  failures: number;
  lastFailureAt: number | null;
  lastSuccessAt: number | null;
}

export class ProviderManager {
  private readonly health = new Map<string, ProviderHealth>();
  private allProvidersCooldownUntil = 0;

  constructor(private readonly providers: MetadataProvider[]) {}

  searchAnime(query: string, limit = 5): Promise<AnimeMetadata[]> {
    return this.runSearchRace(query, limit);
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
    this.throwIfCoolingDown();
    const errors: unknown[] = [];

    for (const provider of this.providers) {
      const startedAt = performance.now();
      try {
        const result = await this.withTimeout(task(provider), provider.id, operation);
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

    throw this.startCooldownError();
  }

  private async runSearchRace(query: string, limit: number): Promise<AnimeMetadata[]> {
    this.throwIfCoolingDown();
    const operation = "searchAnime";
    const errors: unknown[] = [];

    return new Promise<AnimeMetadata[]>((resolve, reject) => {
      let settled = false;
      let completed = 0;

      for (const provider of this.providers) {
        const startedAt = performance.now();
        this.withTimeout(provider.searchAnime(query, limit), provider.id, operation)
          .then((result) => {
            if (result.length === 0) {
              throw new MetadataProviderError("Provider returned no results.", provider.id, true);
            }
            this.recordSuccess(provider.id);
            this.log(operation, provider.id, startedAt, "success", errors.length > 0);
            if (!settled) {
              settled = true;
              resolve(result);
            }
          })
          .catch((error) => {
            errors.push(error);
            this.recordFailure(provider.id);
            this.log(operation, provider.id, startedAt, "failure", errors.length > 1, error);
          })
          .finally(() => {
            completed += 1;
            if (!settled && completed === this.providers.length) {
              reject(this.startCooldownError());
            }
          });
      }
    });
  }

  private throwIfCoolingDown(): void {
    const remainingMs = this.allProvidersCooldownUntil - Date.now();
    if (remainingMs <= 0) return;

    throw new Error(
      `Metadata providers are cooling down after connection failures. Please try again in about ${this.formatWait(remainingMs)}.`,
    );
  }

  private startCooldownError(): Error {
    this.allProvidersCooldownUntil = Date.now() + ALL_PROVIDERS_COOLDOWN_MS;
    return new Error(
      `All metadata providers failed. Please check your internet connection and try again in about ${this.formatWait(
        ALL_PROVIDERS_COOLDOWN_MS,
      )}.`,
    );
  }

  private formatWait(ms: number): string {
    const seconds = Math.max(1, Math.ceil(ms / 1000));
    if (seconds < 60) return `${seconds} seconds`;
    const minutes = Math.ceil(seconds / 60);
    return `${minutes} minute${minutes === 1 ? "" : "s"}`;
  }

  private withTimeout<T>(
    promise: Promise<T>,
    providerId: string,
    operation: string,
  ): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      const timeoutId = window.setTimeout(() => {
        reject(
          new MetadataProviderError(
            `${providerId} timed out while running ${operation}.`,
            providerId as MetadataProviderError["providerId"],
            true,
          ),
        );
      }, PROVIDER_TIMEOUT_MS);

      promise
        .then(resolve)
        .catch(reject)
        .finally(() => window.clearTimeout(timeoutId));
    });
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
