import type {
  AnimeMetadata,
  AnimeRecommendationMetadata,
  MetadataRelation,
} from "../types/AnimeMetadata";

export interface AniListMedia {
  id: number;
  idMal: number | null;
  title: {
    romaji: string | null;
    english: string | null;
    native: string | null;
  };
  synonyms: string[] | null;
  description: string | null;
  format: string | null;
  source: string | null;
  episodes: number | null;
  duration: number | null;
  status: string | null;
  averageScore: number | null;
  meanScore: number | null;
  popularity: number | null;
  season: string | null;
  seasonYear: number | null;
  startDate: { year: number | null; month: number | null; day: number | null };
  endDate: { year: number | null; month: number | null; day: number | null };
  coverImage: { large: string | null; extraLarge: string | null };
  bannerImage: string | null;
  genres: string[] | null;
  studios: { nodes: Array<{ id: number; name: string }> } | null;
  relations?: { edges: Array<{ relationType: string; node: AniListMedia }> } | null;
  recommendations?: {
    nodes: Array<{
      rating: number;
      mediaRecommendation: AniListMedia | null;
    }>;
  } | null;
}

function formatDate(date: AniListMedia["startDate"]): string | null {
  if (!date.year) return null;
  const month = String(date.month ?? 1).padStart(2, "0");
  const day = String(date.day ?? 1).padStart(2, "0");
  return `${date.year}-${month}-${day}`;
}

function mapScore(score: number | null): number | null {
  return score == null ? null : score / 10;
}

function mapRelationName(relationType: string): string {
  const normalized = relationType.toLowerCase();
  if (normalized === "prequel") return "Prequel";
  if (normalized === "sequel") return "Sequel";
  return relationType
    .split("_")
    .map((part) => part.charAt(0) + part.slice(1).toLowerCase())
    .join(" ");
}

export function mapAniListMedia(media: AniListMedia): AnimeMetadata | null {
  if (!media.idMal) return null;

  const title = media.title.english || media.title.romaji || media.title.native || "Untitled";
  return {
    malId: media.idMal,
    providerId: "anilist",
    providerAnimeId: media.id,
    title,
    titleEnglish: media.title.english,
    titleJapanese: media.title.native,
    alternativeTitles: [media.title.romaji, media.title.english, media.title.native, ...(media.synonyms ?? [])]
      .filter((value): value is string => Boolean(value)),
    synopsis: media.description?.replace(/<[^>]+>/g, "") ?? null,
    type: media.format,
    source: media.source,
    episodes: media.episodes,
    duration: media.duration ? `${media.duration} min per ep` : null,
    status: media.status,
    rating: null,
    airedFrom: formatDate(media.startDate),
    airedTo: formatDate(media.endDate),
    score: mapScore(media.meanScore ?? media.averageScore),
    scoredBy: null,
    rank: null,
    popularity: media.popularity,
    season: media.season?.toLowerCase() ?? null,
    year: media.seasonYear ?? media.startDate.year,
    images: {
      poster: media.coverImage.large,
      posterLarge: media.coverImage.extraLarge ?? media.coverImage.large,
      banner: media.bannerImage,
    },
    trailer: null,
    genres: (media.genres ?? []).map((name, index) => ({ id: index + 1, name })),
    studios: (media.studios?.nodes ?? []).map((studio) => ({
      id: studio.id,
      name: studio.name,
    })),
    relations: (media.relations?.edges ?? [])
      .map((edge): MetadataRelation | null => {
        if (!edge.node.idMal) return null;
        return {
          relation: mapRelationName(edge.relationType),
          entry: [
            {
              malId: edge.node.idMal,
              type: "anime" as const,
              name:
                edge.node.title.english ||
                edge.node.title.romaji ||
                edge.node.title.native ||
                "Untitled",
              url: `https://myanimelist.net/anime/${edge.node.idMal}`,
            },
          ],
        };
      })
      .filter((value): value is AnimeMetadata["relations"][number] => Boolean(value)),
    characters: [],
    recommendations: mapAniListRecommendations(media),
    raw: media,
  };
}

export function mapAniListRecommendations(media: AniListMedia): AnimeRecommendationMetadata[] {
  return (media.recommendations?.nodes ?? [])
    .map((node) => {
      const recommendation = node.mediaRecommendation;
      if (!recommendation?.idMal) return null;
      return {
        malId: recommendation.idMal,
        title:
          recommendation.title.english ||
          recommendation.title.romaji ||
          recommendation.title.native ||
          "Untitled",
        posterUrl: recommendation.coverImage.large,
        votes: node.rating,
      };
    })
    .filter((value): value is AnimeRecommendationMetadata => Boolean(value));
}
