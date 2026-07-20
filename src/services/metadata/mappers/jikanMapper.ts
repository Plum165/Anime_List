import type { JikanAnime, JikanRecommendationEntry } from "../../jikan/types";
import type { AnimeMetadata, AnimeRecommendationMetadata } from "../types/AnimeMetadata";

export function mapJikanAnime(anime: JikanAnime): AnimeMetadata {
  return {
    malId: anime.mal_id,
    providerId: "jikan",
    providerAnimeId: anime.mal_id,
    title: anime.title,
    titleEnglish: anime.title_english,
    titleJapanese: anime.title_japanese,
    alternativeTitles: [anime.title_english, anime.title_japanese].filter(Boolean) as string[],
    synopsis: anime.synopsis,
    type: anime.type,
    source: anime.source,
    episodes: anime.episodes,
    duration: anime.duration,
    status: anime.status,
    rating: anime.rating,
    airedFrom: anime.aired?.from ?? null,
    airedTo: anime.aired?.to ?? null,
    score: anime.score,
    scoredBy: anime.scored_by,
    rank: anime.rank,
    popularity: anime.popularity,
    season: anime.season,
    year: anime.year,
    images: {
      poster: anime.images?.jpg?.image_url ?? null,
      posterLarge: anime.images?.jpg?.large_image_url ?? null,
      banner: null,
    },
    trailer: anime.trailer
      ? {
          youtubeId: anime.trailer.youtube_id,
          url: anime.trailer.url,
          embedUrl: anime.trailer.embed_url,
        }
      : null,
    genres: (anime.genres ?? []).map((genre) => ({
      id: genre.mal_id,
      name: genre.name,
    })),
    studios: (anime.studios ?? []).map((studio) => ({
      id: studio.mal_id,
      name: studio.name,
    })),
    relations: (anime.relations ?? []).map((relation) => ({
      relation: relation.relation,
      entry: relation.entry.map((entry) => ({
        malId: entry.mal_id,
        type: entry.type,
        name: entry.name,
        url: entry.url,
      })),
    })),
    characters: [],
    recommendations: [],
    raw: anime,
  };
}

export function mapJikanRecommendations(
  recommendations: JikanRecommendationEntry[],
): AnimeRecommendationMetadata[] {
  return recommendations.map((rec) => ({
    malId: rec.entry.mal_id,
    title: rec.entry.title,
    posterUrl: rec.entry.images.jpg.image_url,
    votes: rec.votes,
  }));
}
