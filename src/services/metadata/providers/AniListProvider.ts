import { mapAniListMedia } from "../mappers/anilistMapper";
import { MetadataProviderError } from "../types/AnimeMetadata";
import type { AniListMedia } from "../mappers/anilistMapper";
import type { AnimeMetadata, AnimeRecommendationMetadata } from "../types/AnimeMetadata";
import type { MetadataProvider } from "./MetadataProvider";

const ANILIST_URL = "https://graphql.anilist.co";
const REQUEST_TIMEOUT_MS = 8_000;

const BASIC_MEDIA_FIELDS = `
  id
  idMal
  title { romaji english native }
  synonyms
  description(asHtml: false)
  format
  source
  episodes
  duration
  status
  averageScore
  meanScore
  popularity
  season
  seasonYear
  startDate { year month day }
  endDate { year month day }
  coverImage { large extraLarge }
  bannerImage
  genres
  studios(isMain: true) { nodes { id name } }
`;

const MEDIA_FIELDS = `
  ${BASIC_MEDIA_FIELDS}
  relations { edges { relationType node { id idMal title { romaji english native } coverImage { large extraLarge } } } }
  recommendations(sort: RATING_DESC, perPage: 10) {
    nodes {
      rating
      mediaRecommendation { id idMal title { romaji english native } coverImage { large extraLarge } }
    }
  }
`;

interface AniListResponse<T> {
  data?: T;
  errors?: Array<{ message: string; status?: number }>;
}

async function requestGraphql<T>(query: string, variables: Record<string, unknown>): Promise<T> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(ANILIST_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ query, variables }),
      signal: controller.signal,
    });
    const payload = (await response.json()) as AniListResponse<T>;
    if (!response.ok || payload.errors?.length) {
      throw new MetadataProviderError(
        payload.errors?.[0]?.message ?? `AniList metadata lookup failed (${response.status}).`,
        "anilist",
        response.status >= 500 || response.status === 429,
        response.status,
      );
    }
    if (!payload.data) {
      throw new MetadataProviderError("AniList returned an empty metadata response.", "anilist", true);
    }
    return payload.data;
  } catch (error) {
    if (error instanceof MetadataProviderError) throw error;
    throw new MetadataProviderError("AniList metadata request failed.", "anilist", true);
  } finally {
    window.clearTimeout(timeoutId);
  }
}

export class AniListProvider implements MetadataProvider {
  readonly id = "anilist" as const;

  async searchAnime(query: string, limit = 5): Promise<AnimeMetadata[]> {
    const data = await requestGraphql<{ Page: { media: AniListMedia[] } }>(
      `query SearchAnime($search: String!, $limit: Int!) {
        Page(page: 1, perPage: $limit) {
          media(search: $search, type: ANIME) { ${BASIC_MEDIA_FIELDS} }
        }
      }`,
      { search: query, limit },
    );
    return data.Page.media.map(mapAniListMedia).filter((anime): anime is AnimeMetadata => Boolean(anime));
  }

  async getAnimeByMalId(malId: number): Promise<AnimeMetadata | null> {
    const data = await requestGraphql<{ Media: AniListMedia | null }>(
      `query AnimeByMalId($malId: Int!) {
        Media(idMal: $malId, type: ANIME) { ${MEDIA_FIELDS} }
      }`,
      { malId },
    );
    return data.Media ? mapAniListMedia(data.Media) : null;
  }

  async getAnimeByTitle(title: string): Promise<AnimeMetadata | null> {
    const results = await this.searchAnime(title, 1);
    return results[0] ?? null;
  }

  async getRecommendations(malId: number): Promise<AnimeRecommendationMetadata[]> {
    return (await this.getAnimeByMalId(malId))?.recommendations ?? [];
  }
}
