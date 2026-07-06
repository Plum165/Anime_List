# Architecture

A map of the codebase — what's where and why. For run instructions see
[README.md](./README.md); for `package.json` scripts see
[SCRIPT.md](./SCRIPT.md); for phase-by-phase build status see the Roadmap
section of README.md — it uses the original 9-phase numbering from the
project's master spec (Phase 4 = import/parsing/DB, Phase 5 = metadata/
artwork). Note that Phase 4 and Phase 5's metadata-fetching half are built
*together* in this codebase (season-chain matching against Jikan happens
during import, since without it there'd be no way to group a franchise's
seasons into one library card) — only Phase 5's local artwork *file caching*
is still outstanding; artwork currently loads live from MAL's CDN.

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
| `layout/` | App shell: `MainLayout` (sidebar + header + routed content), `Sidebar`, `Header`, `StatusBar` (also shows live import progress), `UiProvider` (theme + sidebar-collapsed context, wraps `MotionConfig`). |
| `navigation/` | `NavItem` — single sidebar link, active-state indicator, collapses to icon-only. |
| `cards/` | `PosterCard` — one library grid card (poster, title, score, status, episode/year info). |
| `anime/` | `AnimeGrid` — virtualized responsive poster grid backing the Library page. |
| `ui/` | Reusable primitives: `Button`, `Card`, `Badge`, `EmptyState`, `SectionTitle`, `ThemeSwitcher`, `SearchBar`, `ProgressBar`, `Dropdown`, `GenreBadge`, `RatingBadge`, `StatusChip`. |

### `pages/`

One folder per route, each with an `index.tsx` default export wired up in `src/App.tsx`.

| Page | Status |
| --- | --- |
| `home/` | Placeholder hero + empty states — not yet wired to real data. |
| `library/` | Real: poster grid backed by SQLite, with sort/filter/search. |
| `import/` | Real: multi-step import wizard (`steps/SelectFileStep`, `PreviewStep`, `MatchStep`, `ImportProgressStep`, `SummaryStep`). |
| `favorites/`, `collections/`, `search/`, `statistics/`, `settings/`, `details/` | Placeholders — empty states describing what's coming, no real data wiring yet. |

### `hooks/`

| Hook | Purpose |
| --- | --- |
| `useTheme.ts` | Dark/light theme state, persisted to localStorage. |
| `useSidebar.ts` | Sidebar collapsed/expanded state, persisted to localStorage. |
| `useImportWizard.ts` | Drives the import wizard's step state and calls into `services/import/importRunner.ts`. |
| `useAnimeList.ts` | Queries the library (season groups) with sort/filter/search params. |

### `services/`

| Folder | Purpose |
| --- | --- |
| `jikan/` | `client.ts` (Jikan v4 REST wrapper: search, full anime details), `rateLimiter.ts` (enforces Jikan's rate limit with backoff), `seasonChain.ts` (walks Prequel/Sequel relations to assemble a franchise's season list, resolves/creates the matching `season_groups` row), `types.ts` (Jikan response shapes). |
| `import/` | `parseSpreadsheet.ts` (reads the user's `.xlsx`/`.csv` export into rows), `validate.ts` (pre-network sanity checks), `importRunner.ts` (orchestrates the match phase and the import/season-chain phase, row by row, resumably). |

### `database/`

SQLite access layer — the only place that talks to `@tauri-apps/plugin-sql` directly.

| File | Purpose |
| --- | --- |
| `client.ts` | Singleton `getDb()` — one shared connection handle for the whole app. |
| `types.ts` | TypeScript row types mirroring the SQL schema (see `src-tauri/migrations/`). |
| `queries/animeQueries.ts` | Reads/writes the Jikan-cache `anime` table (+ genres/studios). |
| `queries/seasonGroupQueries.ts` | Reads/writes `season_groups`/`season_group_members` — the library's franchise/card model; also the sort/filter/search query used by the Library page. |
| `queries/importQueries.ts` | Reads/writes `import_jobs`/`import_rows` — the resumable import-job tracking tables. |
| `queries/collectionsQueries.ts`, `queries/settingsQueries.ts` | Thin CRUD stubs for tables that exist in the schema but have no consuming UI yet. |

### `store/`

| File | Purpose |
| --- | --- |
| `importProgressStore.ts` | Zustand store mirroring live import progress (phase, processed/total counts) so the status-bar pill can show it even if the Import page isn't mounted. This is a UI mirror only — SQLite (`import_jobs`/`import_rows`) is the source of truth for anything that must survive a restart. |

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
| `capabilities/default.json` | Tauri permission grants — notably `sql:allow-execute` is required in addition to `sql:default` for any write query (`sql:default` only grants select/load/close). |
| `tauri.conf.json` | App identity, window size, CSP (`connect-src`/`img-src` allow `api.jikan.moe`/`cdn.myanimelist.net`). |
| `Cargo.toml` | Rust dependencies — `tauri-plugin-sql` (sqlite feature), `tauri-plugin-opener`. |
| `icons/` | App icon set (includes Windows Store tile assets generated alongside the base icons). |

## Data model summary

One imported spreadsheet row → one `import_rows` entry → (after matching + season-chain walking) → one `season_groups` entry, which may have multiple `season_group_members` if MAL's Prequel/Sequel relations link several entries into one franchise. The Library page always renders one card per `season_groups` row, using its `representative_anime_id` for poster/title/score.

Artwork is loaded live from MyAnimeList's CDN via the `anime.poster_url`/`poster_url_large` fields — nothing is downloaded to local disk yet (a deliberate scope cut, see the plan history for why).
