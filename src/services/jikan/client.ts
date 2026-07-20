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
const REQUEST_TIMEOUT_MS = 20_000;

async function fetchWithTimeout(url: string): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    window.clearTimeout(timeoutId);
  }
}

async function requestJson<T>(url: string): Promise<T> {
  let attempt = 0;

  for (;;) {
    attempt += 1;
    try {
      const response = await jikanRateLimiter.schedule(() => fetchWithTimeout(url));

      if (response.status === 429) {
        const retryAfterHeader = response.headers.get("Retry-After");
        const retryAfterSeconds = retryAfterHeader
          ? Number(retryAfterHeader)
          : undefined;
        jikanRateLimiter.reportFailure(retryAfterSeconds);
        if (attempt >= MAX_RETRIES) {
          throw new JikanError(
            "Jikan is rate-limiting metadata requests right now. Please wait a minute and resume the import.",
            429,
            true,
          );
        }
        continue;
      }

      if (response.status >= 500) {
        jikanRateLimiter.reportFailure();
        if (attempt >= MAX_RETRIES) {
          throw new JikanError(
            "Jikan's metadata server is temporarily unavailable. Please resume the import later.",
            response.status,
            true,
          );
        }
        continue;
      }

      if (!response.ok) {
        throw new JikanError(
          `Jikan metadata lookup failed (${response.status}).`,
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
          "Couldn't reach Jikan's metadata server. Check your internet connection, then resume the import.",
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
