# ---------------------------------------------------------------------------
# IMPORTANT — read before using this file
#
# Anime Vault is a Tauri desktop application: the real app is a native
# binary linked against your OS's webview (WebView2 on Windows, WebKitGTK on
# Linux, WKWebView on macOS). Docker containers cannot display a native GUI
# window, and a Linux container cannot produce a Windows/macOS binary anyway.
#
# This image therefore does ONLY ONE thing: it builds and serves the React
# frontend (the part of the app that lives in src/, not src-tauri/) so you
# can sanity-check layout, styling, and UI behavior in a regular web browser.
#
# Anything that talks to the Tauri runtime — `@tauri-apps/api` invoke() calls,
# and every native feature added in later phases (SQLite, filesystem access,
# artwork downloads) — will fail or no-op inside this container, because
# there is no Tauri host process here.
#
# To build and run the real desktop app, use `npm run tauri build` (or
# `npm run tauri dev`) directly on a host machine with the Rust toolchain and
# Tauri system dependencies installed. See README.md.
# ---------------------------------------------------------------------------

FROM node:22-slim

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

EXPOSE 4173

# Serves the production frontend bundle only — see the notice above.
CMD ["npm", "run", "preview", "--", "--host", "0.0.0.0", "--port", "4173"]
