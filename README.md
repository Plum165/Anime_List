# Anime Vault

A premium, offline-first desktop app for browsing your MyAnimeList export as a
beautiful personal anime library. Built with Tauri, React, TypeScript, Vite,
and Tailwind CSS.

> **Status: Phase 1 of 9 — app shell only.** Layout, routing, theming, and
> empty-state pages are in place. Import, metadata enrichment, the database
> layer, and every data-driven feature described in the roadmap below are not
> built yet.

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
  components/   Reusable UI (layout, navigation, cards, ui primitives, ...)
  pages/        One folder per route (home, library, details, ...)
  hooks/        Shared React hooks
  services/     External integrations (Jikan API, import parsing) — Phase 2+
  database/     SQLite client + typed queries — Phase 2+
  types/        Shared TypeScript types
  utils/        Small shared utilities
  styles/       Global CSS / Tailwind theme
src-tauri/      Rust backend, Tauri config, and (later) SQL migrations
```

## Roadmap

1. **App shell** — layout, sidebar, header, routing, theme *(done)*
2. Home dashboard with placeholder cards and empty states
3. Library page, poster grid, search, filters
4. Import wizard, spreadsheet parsing, local SQLite database
5. Metadata fetching (Jikan API) and artwork caching
6. Anime details page, favorites, collections
7. Statistics dashboard
8. Settings, cache management, export/backup
9. Polish — animations, accessibility, performance

## Running in Docker (frontend preview only)

A `Dockerfile` is included, but it can **only** build and preview the web
frontend in a browser — it does not and cannot produce or run the native
Tauri desktop application. Tauri apps are OS-native binaries built against a
system webview; there is no meaningful way to run that inside a Linux
container. See the comments at the top of the [Dockerfile](./Dockerfile) for
details, and use `npm run tauri build` on your host machine to get the real
desktop app.
