export interface JikanImageVariant {
  image_url: string | null;
  small_image_url?: string | null;
  large_image_url: string | null;
}

export interface JikanTrailer {
  youtube_id: string | null;
  url: string | null;
  embed_url: string | null;
}

export interface JikanGenre {
  mal_id: number;
  type: string;
  name: string;
  url: string;
}

export interface JikanRelationEntry {
  mal_id: number;
  type: "anime" | "manga";
  name: string;
  url: string;
}

export interface JikanRelation {
  relation: string;
  entry: JikanRelationEntry[];
}

export interface JikanAnime {
  mal_id: number;
  title: string;
  title_english: string | null;
  title_japanese: string | null;
  synopsis: string | null;
  type: string | null;
  source: string | null;
  episodes: number | null;
  duration: string | null;
  status: string | null;
  rating: string | null;
  aired: { from: string | null; to: string | null } | null;
  score: number | null;
  scored_by: number | null;
  rank: number | null;
  popularity: number | null;
  season: string | null;
  year: number | null;
  images: { jpg: JikanImageVariant; webp: JikanImageVariant } | null;
  trailer: JikanTrailer | null;
  genres: JikanGenre[];
  studios: JikanGenre[];
  relations: JikanRelation[];
}

export interface JikanSearchResponse {
  data: JikanAnime[];
}

export interface JikanFullResponse {
  data: JikanAnime;
}

export interface JikanRecommendationEntry {
  entry: {
    mal_id: number;
    title: string;
    images: { jpg: JikanImageVariant; webp: JikanImageVariant };
  };
  url: string;
  votes: number;
}

export interface JikanRecommendationsResponse {
  data: JikanRecommendationEntry[];
}

export class JikanError extends Error {
  status: number;
  retryable: boolean;

  constructor(message: string, status: number, retryable: boolean) {
    super(message);
    this.name = "JikanError";
    this.status = status;
    this.retryable = retryable;
  }
}
