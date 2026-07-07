export interface AnimeRow {
  anime_id: number;
  title: string;
  title_english: string | null;
  title_japanese: string | null;
  synopsis: string | null;
  type: string | null;
  source: string | null;
  episodes: number | null;
  duration: string | null;
  airing_status: string | null;
  aired_from: string | null;
  aired_to: string | null;
  content_rating: string | null;
  mal_score: number | null;
  scored_by: number | null;
  rank: number | null;
  popularity: number | null;
  season: string | null;
  year: number | null;
  poster_url: string | null;
  poster_url_large: string | null;
  trailer_youtube_id: string | null;
  trailer_url: string | null;
  raw_json: string | null;
  jikan_fetched_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface GenreRow {
  id: number;
  mal_id: number;
  name: string;
}

export interface StudioRow {
  id: number;
  mal_id: number;
  name: string;
}

export type WatchStatus =
  | "watching"
  | "completed"
  | "plan_to_watch"
  | "dropped"
  | "on_hold";

export interface SeasonGroupRow {
  id: number;
  display_title: string;
  representative_anime_id: number | null;
  watch_status: WatchStatus;
  user_score: number | null;
  is_favorite: 0 | 1;
  notes: string | null;
  tags_json: string | null;
  created_at: string;
  updated_at: string;
}

export interface SeasonGroupMemberRow {
  id: number;
  season_group_id: number;
  anime_id: number;
  sequence_order: number;
  relation_to_previous: string | null;
}

export interface CollectionRow {
  id: number;
  name: string;
  description: string | null;
  cover_image_path: string | null;
  color: string | null;
  is_pinned: 0 | 1;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface CollectionItemRow {
  id: number;
  collection_id: number;
  season_group_id: number;
  sort_order: number;
  added_at: string;
}

export type ArtworkCacheStatus = "pending" | "downloaded" | "failed";

export interface ArtworkCacheRow {
  id: number;
  anime_id: number;
  asset_type: string;
  remote_url: string;
  local_path: string | null;
  file_size_bytes: number | null;
  status: ArtworkCacheStatus;
  error_message: string | null;
  downloaded_at: string | null;
}

export interface SeasonMemberDetail {
  member_id: number;
  season_group_id: number;
  anime_id: number;
  sequence_order: number;
  relation_to_previous: string | null;
  title: string;
  title_english: string | null;
  type: string | null;
  episodes: number | null;
  year: number | null;
  poster_url: string | null;
  mal_score: number | null;
}

export interface SeasonGroupDetail {
  id: number;
  display_title: string;
  watch_status: WatchStatus;
  user_score: number | null;
  is_favorite: 0 | 1;
  notes: string | null;
  tags: string[];
  representativeAnime: AnimeRow;
  genres: string[];
  studios: string[];
  members: SeasonMemberDetail[];
}

export interface RecommendationRow {
  id: number;
  anime_id: number;
  recommended_mal_id: number;
  recommended_title: string;
  recommended_poster_url: string | null;
  votes: number;
  fetched_at: string;
}

export type ImportJobStatus =
  | "pending"
  | "parsing"
  | "matching"
  | "importing"
  | "completed"
  | "failed"
  | "cancelled";

export interface ImportJobRow {
  id: number;
  source_filename: string;
  status: ImportJobStatus;
  total_rows: number;
  matched_rows: number;
  unmatched_rows: number;
  imported_rows: number;
  current_step: string | null;
  started_at: string | null;
  completed_at: string | null;
  error_message: string | null;
  created_at: string;
}

export type ImportRowMatchStatus =
  | "pending"
  | "searching"
  | "matched"
  | "ambiguous"
  | "unmatched"
  | "duplicate"
  | "error";

export type ImportRowChainStatus = "pending" | "walking" | "done" | "error";

export interface ImportRowRow {
  id: number;
  import_job_id: number;
  row_index: number;
  source_title: string;
  source_watched: number | null;
  source_rating: number | null;
  match_status: ImportRowMatchStatus;
  matched_mal_id: number | null;
  matched_title: string | null;
  match_score: number | null;
  season_group_id: number | null;
  season_chain_status: ImportRowChainStatus;
  error_message: string | null;
  retry_count: number;
  created_at: string;
  updated_at: string;
}

export interface SettingRow {
  key: string;
  value: string;
  updated_at: string;
}

/** Library card view: a season group joined with its representative anime. */
export interface SeasonGroupCard {
  id: number;
  display_title: string;
  watch_status: WatchStatus;
  user_score: number | null;
  is_favorite: 0 | 1;
  poster_url: string | null;
  local_poster_path: string | null;
  mal_score: number | null;
  episodes: number | null;
  year: number | null;
  season_count: number;
}

export type LibrarySortKey =
  | "alphabetical"
  | "recently_added"
  | "highest_rated"
  | "lowest_rated"
  | "most_episodes"
  | "release_year"
  | "popularity"
  | "watch_status";

export interface LibraryFilters {
  genre?: string;
  studio?: string;
  year?: number;
  minUserScore?: number;
  minMalScore?: number;
  watchStatus?: WatchStatus;
  favoriteOnly?: boolean;
}

export interface LibraryQueryParams {
  sortBy?: LibrarySortKey;
  filters?: LibraryFilters;
  searchQuery?: string;
  limit?: number;
}

export interface FilterOptions {
  genres: string[];
  studios: string[];
  years: number[];
}
