export type MetadataProviderId = "jikan" | "anilist";

export interface MetadataImageSet {
  poster: string | null;
  posterLarge: string | null;
  banner: string | null;
}

export interface MetadataTrailer {
  youtubeId: string | null;
  url: string | null;
  embedUrl: string | null;
}

export interface MetadataNamedResource {
  id: number;
  name: string;
}

export interface MetadataRelationEntry {
  malId: number;
  type: "anime" | "manga";
  name: string;
  url: string | null;
}

export interface MetadataRelation {
  relation: string;
  entry: MetadataRelationEntry[];
}

export interface AnimeRecommendationMetadata {
  malId: number;
  title: string;
  posterUrl: string | null;
  votes: number;
}

export interface AnimeMetadata {
  malId: number;
  providerId: MetadataProviderId;
  providerAnimeId: number;
  title: string;
  titleEnglish: string | null;
  titleJapanese: string | null;
  alternativeTitles: string[];
  synopsis: string | null;
  type: string | null;
  source: string | null;
  episodes: number | null;
  duration: string | null;
  status: string | null;
  rating: string | null;
  airedFrom: string | null;
  airedTo: string | null;
  score: number | null;
  scoredBy: number | null;
  rank: number | null;
  popularity: number | null;
  season: string | null;
  year: number | null;
  images: MetadataImageSet;
  trailer: MetadataTrailer | null;
  genres: MetadataNamedResource[];
  studios: MetadataNamedResource[];
  relations: MetadataRelation[];
  characters: unknown[];
  recommendations: AnimeRecommendationMetadata[];
  raw: unknown;
}

export class MetadataProviderError extends Error {
  constructor(
    message: string,
    readonly providerId: MetadataProviderId,
    readonly retryable = true,
    readonly status = 0,
  ) {
    super(message);
    this.name = "MetadataProviderError";
  }
}
