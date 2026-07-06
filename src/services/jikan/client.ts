import { jikanRateLimiter } from "./rateLimiter";
import { JikanError } from "./types";
import type {
  JikanAnime,
  JikanFullResponse,
  JikanRecommendationEntry,
  JikanRecommendationsResponse,
  JikanSearchResponse,
} from "./types";

const BASE_URL = "https://api.jikan.moe/v4";
const MAX_RETRIES = 5;

async function requestJson<T>(url: string): Promise<T> {
  let attempt = 0;

  for (;;) {
    attempt += 1;
    try {
      const response = await jikanRateLimiter.schedule(() => fetch(url));

      if (response.status === 429) {
        const retryAfterHeader = response.headers.get("Retry-After");
        const retryAfterSeconds = retryAfterHeader
          ? Number(retryAfterHeader)
          : undefined;
        jikanRateLimiter.reportRateLimited(retryAfterSeconds);
        if (attempt >= MAX_RETRIES) {
          throw new JikanError("Jikan rate limit exceeded", 429, true);
        }
        continue;
      }

      if (response.status >= 500) {
        if (attempt >= MAX_RETRIES) {
          throw new JikanError(
            `Jikan server error: ${response.status}`,
            response.status,
            true,
          );
        }
        continue;
      }

      if (!response.ok) {
        throw new JikanError(
          `Jikan request failed: ${response.status}`,
          response.status,
          false,
        );
      }

      jikanRateLimiter.reportSuccess();
      return (await response.json()) as T;
    } catch (error) {
      if (error instanceof JikanError) throw error;
      if (attempt >= MAX_RETRIES) {
        throw new JikanError(
          error instanceof Error ? error.message : "Jikan request failed",
          0,
          true,
        );
      }
    }
  }
}

export async function searchAnime(
  query: string,
  limit = 5,
): Promise<JikanAnime[]> {
  const url = `${BASE_URL}/anime?q=${encodeURIComponent(query)}&limit=${limit}`;
  const response = await requestJson<JikanSearchResponse>(url);
  return response.data;
}

export async function getAnimeFull(malId: number): Promise<JikanAnime> {
  const url = `${BASE_URL}/anime/${malId}/full`;
  const response = await requestJson<JikanFullResponse>(url);
  return response.data;
}

export async function getRecommendations(
  malId: number,
): Promise<JikanRecommendationEntry[]> {
  const url = `${BASE_URL}/anime/${malId}/recommendations`;
  const response = await requestJson<JikanRecommendationsResponse>(url);
  return response.data;
}
