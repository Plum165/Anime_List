CREATE TABLE artwork_cache (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    anime_id INTEGER NOT NULL REFERENCES anime(anime_id) ON DELETE CASCADE,
    asset_type TEXT NOT NULL DEFAULT 'poster',
    remote_url TEXT NOT NULL,
    local_path TEXT,
    file_size_bytes INTEGER,
    status TEXT NOT NULL DEFAULT 'pending',
    error_message TEXT,
    downloaded_at TEXT,
    UNIQUE (anime_id, asset_type)
);

CREATE TABLE anime_recommendations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    anime_id INTEGER NOT NULL REFERENCES anime(anime_id) ON DELETE CASCADE,
    recommended_mal_id INTEGER NOT NULL,
    recommended_title TEXT NOT NULL,
    recommended_poster_url TEXT,
    votes INTEGER NOT NULL DEFAULT 0,
    fetched_at TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE (anime_id, recommended_mal_id)
);

CREATE INDEX idx_anime_recommendations_anime_id ON anime_recommendations(anime_id);
