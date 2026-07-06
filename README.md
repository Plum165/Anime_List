# Anime Vault

A premium, offline-first desktop app for browsing your MyAnimeList export as a
beautiful personal anime library. Built with Tauri, React, TypeScript, Vite,
and Tailwind CSS.

> **Status: Phases 1, 3, 4, 5, 6, 7, and 8 done.** App shell, the Library page
> (poster grid, sort/filter/search), the import wizard (Excel/CSV parsing,
> validation, preview, resumable SQLite-backed progress), Jikan metadata
> fetching (search + season-chain matching), local artwork caching (real
> file downloads, repair, and clear — served via Tauri's asset protocol,
> works offline once cached), the Details/Favorites/Collections pages
> (notes, tags, favoriting, related anime, recommendations, trailers,
> custom collections), a real Statistics dashboard (score/genre/studio/
> release-year charts, completion breakdown, estimated watch time), and
> Settings' Database tools (backup/restore/export), Cache management, and a
> real working light/dark theme are all working end-to-end. Only the Home
> dashboard and a handful of Settings placeholders (General/Import/
> Metadata/AI/Support) are not built yet — see the roadmap below.

## Prerequisites

- **Node.js** 22.x and **npm** 10.x
- **Rust** 1.96+ via [rustup](https://rustup.rs/)
- **Tauri CLI system dependencies** for your platform — see the
  [official Tauri prerequisites guide](https://tauri.app/start/prerequisites/):
  - **Windows:** Visual Studio Build Tools with the "Desktop development with
    C++" workload, plus the WebView2 runtime (preinstalled on most modern
    Windows 10/11 systems).
  - **macOS:** Xcode Command Line Tools.
  - **Linux:** `webkit2gtk`, `libayatana-appindicator3`, and related system
    packages (see the Tauri guide for your distro).

## Getting started

```bash
npm install
```

### Run the desktop app (recommended)

```bash
npm run tauri dev
```

Opens the native Anime Vault window with hot-reload for both the React
frontend and Rust backend. This is the intended way to develop and use the
app.

### Run the frontend only (browser preview)

```bash
npm run dev
```

Starts the Vite dev server on `http://localhost:1420`. Useful for fast UI
iteration in a browser, but any Tauri-specific functionality (native APIs,
future database/file-system access) will not work outside the Tauri runtime.

### Build a native installer

```bash
npm run tauri build
```

Produces a platform-native installer/binary under
`src-tauri/target/release/bundle/`.

See [SCRIPT.md](./SCRIPT.md) for a full reference of every available script.

## Project structure

```
src/
  components/   Reusable UI (layout, navigation, cards, anime, ui primitives, ...)
  pages/        One folder per route (home, library, details, import, ...)
  hooks/        Shared React hooks
  services/     External integrations (Jikan API, import parsing/orchestration)
  database/     SQLite client + typed queries
  store/        Zustand store for live import progress
  types/        Shared TypeScript types
  utils/        Small shared utilities
  styles/       Global CSS / Tailwind theme
src-tauri/      Rust backend, Tauri config, SQL migrations
```

See [ARCHITECTURE.md](./ARCHITECTURE.md) for a file-by-file map of the codebase.

## Roadmap

1. **App shell** — layout, sidebar, header, routing, theme *(done)*
2. Home dashboard with real data (currently placeholder cards/empty states)
3. **Library page, poster grid, search, filters** *(done)*
4. **Import wizard, spreadsheet parsing, local SQLite database** *(done)*
5. **Metadata fetching and local artwork caching** *(done)* — posters download to `$APPDATA/artwork/` (the same folder the SQLite database lives in), served via Tauri's asset protocol, with repair/clear actions in Settings
6. **Anime details page, favorites, collections** *(done)* — notes, tags, related anime, recommendations, trailers, custom collections
7. **Statistics dashboard** *(done)* — score distribution, top genres/studios, library-by-release-year, completion breakdown, estimated watch time; built on `recharts`, following the `dataviz` skill's method (validated sequential color ramp, hover tooltips, `ResponsiveContainer` resizing)
8. **Settings & maintenance** *(done)* — Database tools (backup/restore/export via native file dialogs, `tauri-plugin-dialog`), Cache management, and a real working Dark/Light theme (previously the toggle had no visual effect — every color token now has a `:root.light` override). General/Import/Metadata/AI/Support remain placeholders — none have a concrete feature attached to them yet
9. Polish — animations, accessibility, performance

## Running in Docker (frontend preview only)

A `Dockerfile` is included, but it can **only** build and preview the web
frontend in a browser — it does not and cannot produce or run the native
Tauri desktop application. Tauri apps are OS-native binaries built against a
system webview; there is no meaningful way to run that inside a Linux
container. See the comments at the top of the [Dockerfile](./Dockerfile) for
details, and use `npm run tauri build` on your host machine to get the real
desktop app.
