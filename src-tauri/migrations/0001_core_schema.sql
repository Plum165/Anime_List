CREATE TABLE anime (
    anime_id INTEGER PRIMARY KEY,
    title TEXT NOT NULL,
    title_english TEXT,
    title_japanese TEXT,
    synopsis TEXT,
    type TEXT,
    source TEXT,
    episodes INTEGER,
    duration TEXT,
    airing_status TEXT,
    aired_from TEXT,
    aired_to TEXT,
    content_rating TEXT,
    mal_score REAL,
    scored_by INTEGER,
    rank INTEGER,
    popularity INTEGER,
    season TEXT,
    year INTEGER,
    poster_url TEXT,
    poster_url_large TEXT,
    trailer_youtube_id TEXT,
    trailer_url TEXT,
    raw_json TEXT,
    jikan_fetched_at TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE genres (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    mal_id INTEGER NOT NULL UNIQUE,
    name TEXT NOT NULL
);

CREATE TABLE studios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    mal_id INTEGER NOT NULL UNIQUE,
    name TEXT NOT NULL
);

CREATE TABLE anime_genres (
    anime_id INTEGER NOT NULL REFERENCES anime(anime_id) ON DELETE CASCADE,
    genre_id INTEGER NOT NULL REFERENCES genres(id) ON DELETE CASCADE,
    PRIMARY KEY (anime_id, genre_id)
);

CREATE TABLE anime_studios (
    anime_id INTEGER NOT NULL REFERENCES anime(anime_id) ON DELETE CASCADE,
    studio_id INTEGER NOT NULL REFERENCES studios(id) ON DELETE CASCADE,
    PRIMARY KEY (anime_id, studio_id)
);

CREATE INDEX idx_anime_genres_genre_id ON anime_genres(genre_id);
CREATE INDEX idx_anime_studios_studio_id ON anime_studios(studio_id);

CREATE TABLE season_groups (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    display_title TEXT NOT NULL,
    representative_anime_id INTEGER REFERENCES anime(anime_id),
    is_completed INTEGER NOT NULL DEFAULT 0,
    user_score INTEGER,
    is_favorite INTEGER NOT NULL DEFAULT 0,
    notes TEXT,
    tags_json TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE season_group_members (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    season_group_id INTEGER NOT NULL REFERENCES season_groups(id) ON DELETE CASCADE,
    anime_id INTEGER NOT NULL UNIQUE REFERENCES anime(anime_id) ON DELETE CASCADE,
    sequence_order INTEGER NOT NULL,
    relation_to_previous TEXT,
    UNIQUE (season_group_id, sequence_order)
);
