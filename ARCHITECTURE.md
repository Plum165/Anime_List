# Architecture

A map of the codebase — what's where and why. For run instructions see
[README.md](./README.md); for `package.json` scripts see
[SCRIPT.md](./SCRIPT.md); for phase-by-phase build status see the Roadmap
section of README.md — it uses the original 9-phase numbering from the
project's master spec (Phase 4 = import/parsing/DB, Phase 5 = metadata/
artwork, Phase 6 = details/favorites/collections, Phase 7 = statistics,
Phase 8 = settings/maintenance). Note that Phase 4 and Phase 5's
metadata-fetching half are built *together* in this codebase (season-chain
matching happens during import, since without it there'd be no way to group
a franchise's seasons into one library card). Metadata now flows through a
provider layer: Jikan is the primary source, AniList GraphQL is the automatic
fallback for timeouts, rate limits, upstream errors, and empty search results.

A later product-review pass replaced the binary `is_completed` flag with a
real 5-state `watch_status` (Watching/Completed/Plan to Watch/Dropped/On
Hold — migration `0007`), added a manual Add/Edit/Delete Anime workflow,
made Home a real data-driven dashboard, added auto-updating "smart"
collections keyed off watch status, fixed a Library poster-grid overlap
bug, and removed the Search page and every unfinished placeholder Settings
card. See the sections below for where each of those lives now.

## Top level

| Path | Purpose |
| --- | --- |
| `src/` | React + TypeScript frontend (see below). |
| `src-tauri/` | Rust backend, Tauri config, SQL migrations (see below). |
| `public/` | Static assets served as-is by Vite. |
| `Dockerfile` | Frontend-preview-only container — cannot build/run the native app. |
| `README.md` | How to run the app (dev, build, prerequisites). |
| `SCRIPT.md` | Reference table of every `package.json` script. |

## `src/`

### `components/`

| Folder | Contents |
| --- | --- |
| `layout/` | App shell: `MainLayout` (sidebar + header + routed content), `Sidebar` (also shows live database/artwork-cache size), `Header`, `StatusBar` (also shows live import progress), `UiProvider` (theme + sidebar-collapsed context, wraps `MotionConfig`). |
| `navigation/` | `NavItem` — single sidebar link, active-state indicator, collapses to icon-only. |
| `cards/` | `PosterCard` — one library grid card (poster, title, score, status, episode/year info); prefers a locally cached poster over the remote CDN URL when one exists. |
| `anime/` | `AnimeGrid` — virtualized responsive poster grid backing the Library, Favorites, and Collection-detail pages. Row height is computed dynamically from the actual column width (`columnWidth × 1.5` poster aspect + a fixed per-mode text-block height), not a hardcoded constant — a hardcoded estimate previously caused posters to overlap the row below at column widths it didn't match. |
| `details/` | `HeroBanner`, `SeasonList`, `RelatedAnimeRow`, `RecommendationsRow`, `TrailerEmbed`, `NotesEditor`, `TagInput` — reusable sections composed by the Details page. |
| `dialogs/` | `AddToCollectionDialog` — checklist of collections + inline "new collection" create; `AddEditAnimeDialog` — the manual Add/Edit Anime form (optional "Search MAL" match step, status/score/episodes/notes fields, locks title/episodes for MAL-matched entries). Both built on `ui/Dialog`. |
| `charts/` | `ChartCard` (shared card + `ResponsiveContainer` + empty-state wrapper every chart is built on), `ScoreDistributionChart`, `CategoryBarChart` (generic top-N horizontal bar, reused for both genre and studio analytics), `ReleaseYearChart`, `WatchStatusChart` (a plain CSS 5-segment status bar, not Recharts — see the note in that file). Built on `recharts`; palette and interaction choices follow the `dataviz` skill (see Phase 7 in the plan history for the validated color ramp). |
| `ui/` | Reusable primitives: `Button`, `Card`, `Badge`, `EmptyState`, `SectionTitle`, `ThemeSwitcher`, `SearchBar`, `ProgressBar`, `Dropdown`, `GenreBadge`, `RatingBadge`, `StatusChip` (5-state watch-status badge), `StatsCard` (headline-number tile), `Dialog` (portal-rendered modal, Escape/click-outside to close). |

### `pages/`

One folder per route, each with an `index.tsx` default export wired up in `src/App.tsx`.

| Page | Status |
| --- | --- |
| `home/` | Real dashboard: hero banner (personalized once there's data), overview `StatsCard` tiles (total/watching/completed/favorites), Continue Watching (`watch_status = 'watching'`) and Recently Added poster rows, quick actions (Add Anime, Import List, Open Library). Backed by `useHomeDashboard.ts`. |
| `library/` | Real: poster grid backed by SQLite, with sort/filter/search, a watch-status filter (with live counts in the dropdown), a `watch_status` sort option, an "Add Anime" entry point, and `?status=` URL sync so Collections' smart-collection tiles can deep-link in with a status pre-applied. |
| `import/` | Real: multi-step import wizard (`steps/SelectFileStep`, `PreviewStep`, `MatchStep`, `ImportProgressStep`, `SummaryStep`). |
| `details/` | Real: cinematic per-anime page — synopsis, genres/studios, seasons, trailer, related anime, recommendations, notes, tags, favorite toggle, add-to-collection, refresh metadata, and Edit/Delete (Edit opens `AddEditAnimeDialog` in edit mode; Delete confirms via a native `ask()` dialog before removing the entry). Reached via a **season_group id**, not a raw MAL anime id. |
| `favorites/` | Real: `AnimeGrid` filtered to `is_favorite = 1`, same empty-state pattern as Library. |
| `collections/` | Real: a "Smart Collections" section (one tile per `WatchStatus` value with a nonzero count, linking to `/library?status=<value>` — virtual/computed, not a materialized `collections` row, so nothing needs manual syncing) above the existing user-created shelf list (name, item count, poster preview) + `create`; `collections/detail.tsx` (route `/collections/:id`) shows one collection's full grid + delete. |
| `settings/` | Database (backup/restore/export), Cache (download/repair/clear artwork, live size), and Appearance (real Dark/Light toggle) are real; About is real static content (version, roadmap). The former General/Import/Metadata/AI/Support placeholder cards were removed outright — no concrete feature was ever attached to them. |
| `statistics/` | Real: overview stat tiles + score distribution, top genres/studios, library-by-release-year, and a 5-segment watch-status chart. |

### `hooks/`

| Hook | Purpose |
| --- | --- |
| `useTheme.ts` | Dark/light theme state, persisted to localStorage. |
| `useSidebar.ts` | Sidebar collapsed/expanded state, persisted to localStorage. |
| `useImportWizard.ts` | Drives the import wizard's step state and calls into `services/import/importRunner.ts`. |
| `useAnimeList.ts` | Queries the library (season groups) with sort/filter/search params. |
| `useStorageStats.ts` | Database file size + artwork cache size, for the Sidebar footer. |
| `useFavorites.ts` | Favorited season groups, same `SeasonGroupCard` shape as the Library query. |
| `useCollections.ts` | Collection shelves (with item count + poster preview) + create/rename/delete. |
| `useSeasonGroupDetail.ts` | Loads one season group's full detail (representative anime, genres/studios, ordered season members, notes/tags) and exposes favorite/notes/tags/refresh-metadata actions. |
| `useStatistics.ts` | Fetches every Statistics-page dataset (overview, score/genre/studio/release-year distributions, watch-status counts) in parallel. |
| `useHomeDashboard.ts` | Fetches the Home page's dataset (Continue Watching, Recently Added, overview counts) in parallel; exposes `refresh()` so Add/Edit/Delete Anime actions can update the dashboard without a full page reload. |

### `services/`

| Folder | Purpose |
| --- | --- |
| `metadata/` | Provider-agnostic metadata layer: `MetadataService.ts` is the app-facing API; `ProviderManager.ts` handles provider priority, retry/fallback, health, and logging; `providers/JikanProvider.ts` uses the existing Jikan REST client; `providers/AniListProvider.ts` uses AniList GraphQL as fallback and maps `idMal` back to the MAL id used by SQLite; `types/AnimeMetadata.ts` is the unified model cached by the database; `mappers/` converts provider responses into that model. |
| `jikan/` | Low-level Jikan integration: `client.ts` (Jikan v4 REST wrapper with request timeout), `rateLimiter.ts` (conservative queue/backoff), `seasonChain.ts` (walks Prequel/Sequel relations using `metadataService`, then resolves/creates the matching `season_groups` row — writes autocommit individually rather than in a manual transaction, see the note in that file), `types.ts` (Jikan response shapes used only by the Jikan provider and old-cache compatibility). |
| `import/` | `parseSpreadsheet.ts` (reads the user's `.xlsx`/`.csv` export into rows), `validate.ts` (pre-network sanity checks), `importRunner.ts` (orchestrates the match phase and the import/season-chain phase, row by row, resumably). |
| `artwork/` | `artworkDownloader.ts` (fetches an image, writes it under `$APPDATA/artwork/` — the same base directory `tauri-plugin-sql` resolves the database into — via `@tauri-apps/plugin-fs`, resolves a webview-loadable URL via `convertFileSrc`), `artworkQueue.ts` (bulk download / cache-repair jobs with limited concurrency). |
| `backup/` | `backupService.ts` — `createBackup()` (WAL-checkpoints then copies the live `.db` file to a user-chosen location via `@tauri-apps/plugin-dialog`'s native save dialog), `restoreBackup()` (native open dialog + confirmation, closes the live connection, overwrites the database file — app must be manually restarted afterward), `exportLibrary()` (writes the full library as portable JSON via `database/queries/exportQueries.ts`). |
| `manualEntry/` | `manualEntryService.ts` — the manual Add/Edit/Delete Anime workflow. `createManualAnimeEntry()` allocates a synthetic **negative** `anime_id` (real MAL ids are always positive) for a bare offline record; `createMatchedAnimeEntry()` reuses `seasonChain.ts`'s `walkSeasonChain`/`resolveSeasonGroup` so a MAL-matched manual add gets full season-chain grouping and dedup for free; `updateAnimeEntry()`/`deleteAnimeEntry()` only ever touch `title`/`episodes` or delete the underlying `anime` row for synthetic (negative-id) entries — real MAL cache rows are edited via "Refresh metadata" and never deleted. |

### `database/`

SQLite access layer — the only place that talks to `@tauri-apps/plugin-sql` directly.

| File | Purpose |
| --- | --- |
| `client.ts` | Singleton `getDb()` — one shared connection handle for the whole app; `closeDb()` closes it and resets the singleton, used before Restore overwrites the live database file. |
| `types.ts` | TypeScript row types mirroring the SQL schema (see `src-tauri/migrations/`). |
| `queries/animeQueries.ts` | Reads/writes cached provider metadata in the `anime` table (+ genres/studios). The schema remains MAL-id based, but `raw_json` now stores the unified `AnimeMetadata` model; old Jikan-shaped cache rows are normalized when read. |
| `queries/seasonGroupQueries.ts` | Reads/writes `season_groups`/`season_group_members` — the library's franchise/card model; the sort/filter/search query used by Library/Favorites (including the `watchStatus` filter and `watch_status` sort key, and an optional `limit` used by the Home dashboard); `getSeasonGroupDetail`, `updateWatchStatus`, `deleteSeasonGroup`, favorite/notes/tags updates. |
| `queries/collectionsQueries.ts` | Full collection CRUD — create/rename/delete, add/remove item, per-collection contents, shelf-view previews. |
| `queries/importQueries.ts` | Reads/writes `import_jobs`/`import_rows` — the resumable import-job tracking tables. |
| `queries/artworkQueries.ts` | Reads/writes `artwork_cache` — missing-artwork lookup, cache stats, clear. |
| `queries/recommendationsQueries.ts` | Reads/writes `anime_recommendations` — provider-agnostic recommendation cache consumed by the Details page. |
| `queries/statsQueries.ts` | `getDatabaseSizeBytes()` via `PRAGMA page_count`/`page_size`, for the Sidebar footer. |
| `queries/statisticsQueries.ts` | Aggregate queries behind the Statistics page — overview stats, score/genre/studio/release-year distributions, and `getWatchStatusCounts()` (a 5-way breakdown, also consumed by the Library filter dropdown and Collections' Smart Collections tiles). |
| `queries/settingsQueries.ts` | Thin CRUD stub for the `settings` key/value table — schema exists, no consuming UI yet. |
| `queries/exportQueries.ts` | `getExportData()` — assembles the full library (every season group + its ordered seasons) into one JSON-serializable structure for Settings' Export action. |

### `store/`

| File | Purpose |
| --- | --- |
| `importProgressStore.ts` | Zustand store mirroring live import progress (phase, processed/total counts) so the status-bar pill can show it even if the Import page isn't mounted. |
| `artworkCacheStore.ts` | Same pattern for a bulk artwork download/repair job, consumed by the Settings Cache card. |

Both stores are UI mirrors only — SQLite is the source of truth for anything that must survive a restart.

### `types/`, `utils/`, `styles/`

- `types/navigation.ts` — sidebar nav config (single source of truth for `Sidebar`/`NavItem`).
- `types/theme.ts` — theme mode type.
- `utils/cn.ts` — `clsx` + `tailwind-merge` class-name helper used by every styled component.
- `styles/globals.css` — Tailwind import, color palette as CSS variables (`@theme`), resets, focus-ring/scrollbar styling.

## `src-tauri/`

| Path | Purpose |
| --- | --- |
| `src/lib.rs` | Registers the `tauri-plugin-sql` migrations and plugins; app entry point. |
| `migrations/0001_core_schema.sql` | `anime`, `genres`, `studios`, join tables, `season_groups`, `season_group_members`. |
| `migrations/0002_collections.sql` | `collections`, `collection_items`. |
| `migrations/0003_import_tracking.sql` | `import_jobs`, `import_rows` — the resumable import backbone. |
| `migrations/0004_settings.sql` | Key/value `settings` table (not yet consumed by any UI). |
| `migrations/0005_artwork_and_recommendations.sql` | `artwork_cache` (local poster download tracking) and `anime_recommendations` (Jikan recommendations cache). |
| `migrations/0006_prefer_english_titles.sql` | One-time backfill: recomputes every existing `season_groups.display_title` to prefer the anime's English title over its default (often romaji) title, matching the forward-fix in `seasonChain.ts`. |
| `migrations/0007_watch_status.sql` | Replaces the binary `season_groups.is_completed` flag with a 5-state `watch_status` (`watching`/`completed`/`plan_to_watch`/`dropped`/`on_hold`, `CHECK`-constrained), backfilling `completed`/`plan_to_watch` from the old flag before dropping it. |
| `capabilities/default.json` | Tauri permission grants — notably `sql:allow-execute` is required in addition to `sql:default` for any write query (`sql:default` only grants select/load/close); `fs:scope` covers `$APPDATA/artwork/**` (the artwork cache) plus `$APPDATA/anime_vault.db` explicitly (the database file itself isn't inside the artwork scope, and Backup/Restore need to read/write it directly); `dialog:default` covers the native save/open/confirm dialogs used by Backup/Restore/Export — files picked through those dialogs get temporary fs-scope access automatically, so no extra scope entries were needed for arbitrary user-chosen backup/export locations. |
| `tauri.conf.json` | App identity, window size, CSP (`connect-src` allows `api.jikan.moe`, `cdn.myanimelist.net`, and `graphql.anilist.co`; `img-src` also allows the `asset:`/`http://asset.localhost` scheme for locally cached posters plus MAL/AniList image hosts; `frame-src` allows `youtube.com` for trailer embeds), `security.assetProtocol` enabled and scoped to the artwork folder. |
| `Cargo.toml` | Rust dependencies — `tauri-plugin-sql` (sqlite feature), `tauri-plugin-fs`, `tauri-plugin-dialog`, `tauri-plugin-opener`. |
| `icons/` | App icon set (includes Windows Store tile assets generated alongside the base icons). |

## Data model summary

One imported spreadsheet row → one `import_rows` entry → (after matching + season-chain walking) → one `season_groups` entry, which may have multiple `season_group_members` if MAL's Prequel/Sequel relations link several entries into one franchise. The Library/Favorites/Collection-detail pages always render one card per `season_groups` row, using its `representative_anime_id` for poster/title/score. `season_groups` also carries the user-facing state added in Phase 6 — `is_favorite`, `notes`, `tags_json` — plus a `watch_status` (migration `0007`, replacing the old binary `is_completed` flag) and `collection_items` linking season groups into user-created `collections`.

Manually-added anime (via the Library/Home "Add Anime" action) skip the import pipeline entirely: `services/manualEntry/manualEntryService.ts` either allocates a synthetic negative `anime_id` for a bare offline record, or — if the user opts into the dialog's "Search MAL" step — reuses the same `walkSeasonChain`/`resolveSeasonGroup` functions the import pipeline uses, so a matched manual add gets full season-chain grouping and dedupes against an already-imported entry for free.

"Smart" collections (surfaced on the Collections page) are not materialized `collections` rows — they're just links into the Library page with a `watch_status` filter pre-applied via `?status=`, so there is nothing to keep in sync as `watch_status` values change.

Artwork: `anime.poster_url`/`poster_url_large` are the remote CDN URLs (populated at import time); `artwork_cache` tracks whether each representative anime's poster has been downloaded to `$APPDATA/artwork/{anime_id}.jpg` and its resolved `local_path` (a `convertFileSrc` asset URL). Every poster-rendering query (`getLibraryCards`, `getFavoriteCards`, `getCollectionItems`) left-joins `artwork_cache` and prefers `local_path` when present, falling back to the remote URL — so the UI works fully offline once a poster is cached, and still works immediately after import before the cache job has run.

Metadata provider flow: UI, import, manual matching, details refresh, season-chain walking, and recommendations call `metadataService` rather than Jikan directly. `ProviderManager` tries providers in priority order, logs duration/result/fallback status to the console, treats empty search/recommendation results as fallback candidates, and returns a friendly all-providers-failed error only after every provider fails. Jikan remains first because the database and season grouping are MAL-id based; AniList fallback only stores records where `idMal` exists, preserving the existing schema and avoiding a migration.

Titles: `season_groups.display_title` prefers the anime's English title (`anime.title_english`) over its default title, falling back to the default when no English title exists — set at season-group creation time and backfilled for pre-existing data by migration `0006`.

Statistics: every chart on the Statistics page reads from the existing schema directly (no new tables) — score/genre/studio/release-year distributions and the 5-way watch-status breakdown are all plain aggregate queries. The one caveat: there's no "date watched" field anywhere (the source spreadsheet never had one), so "watch time" is a best-effort estimate (episodes × a regex-parsed duration, summed over completed franchises only) and a literal watching-activity timeline isn't possible — the release-year chart uses the anime's *air date* instead, which is real data.

Theming: `src/styles/globals.css` defines every `--color-*` token once in dark values, with a `:root.light` block overriding the background/text/border tokens for light mode (accents stay the same in both — they read fine on either). Before Phase 8, toggling the theme had no visual effect at all since no light override existed; the sequential chart ramp (`--color-chart-seq-*`) is still only validated against the dark card surface — flagged as a good follow-up, not re-litigated this phase.

Backup/Restore/Export: `createBackup()`/`restoreBackup()`/`exportLibrary()` in `src/services/backup/backupService.ts` resolve the live database's real path via `@tauri-apps/api/path`'s `appDataDir()` (the bare `"sqlite:anime_vault.db"` string passed to `Database.load` resolves there). Restore closes the live connection first (`closeDb()`) since `tauri-plugin-sql`'s connection can't be safely hot-swapped mid-session — the app must be manually closed and reopened after a restore completes.
