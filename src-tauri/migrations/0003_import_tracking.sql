CREATE TABLE import_jobs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    source_filename TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    total_rows INTEGER NOT NULL DEFAULT 0,
    matched_rows INTEGER NOT NULL DEFAULT 0,
    unmatched_rows INTEGER NOT NULL DEFAULT 0,
    imported_rows INTEGER NOT NULL DEFAULT 0,
    current_step TEXT,
    started_at TEXT,
    completed_at TEXT,
    error_message TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE import_rows (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    import_job_id INTEGER NOT NULL REFERENCES import_jobs(id) ON DELETE CASCADE,
    row_index INTEGER NOT NULL,
    source_title TEXT NOT NULL,
    source_watched INTEGER,
    source_rating INTEGER,
    match_status TEXT NOT NULL DEFAULT 'pending',
    matched_mal_id INTEGER,
    matched_title TEXT,
    match_score REAL,
    season_group_id INTEGER REFERENCES season_groups(id),
    season_chain_status TEXT NOT NULL DEFAULT 'pending',
    error_message TEXT,
    retry_count INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_import_rows_job_match_status ON import_rows(import_job_id, match_status);
CREATE INDEX idx_import_rows_job_chain_status ON import_rows(import_job_id, season_chain_status);
