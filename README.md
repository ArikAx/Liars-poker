# פוקר שקרני · Liar’s Poker

A Hebrew, right-to-left multiplayer card game for 2–10 players, with a single shared table and a local practice mode.

Live application: https://liars-poker-table.cubikuki.chatgpt.site

## Features

- One online table, private hands and server-validated actions.
- Four cards per player, one card lost by the round loser, elimination at zero, last player wins.
- Ten custom hand categories (no straights or flushes).
- A compact landscape layout for phones and a separate round-results grid.
- Prepare a hand between rounds; it is not submitted automatically.
- Local practice against two computer players.
- Installable PWA: home-screen icons, standalone display, landscape preference, Android/Chromium install prompt, and iPhone installation instructions.

## Install on a phone

Open the live URL in the device browser and sign in if asked. The current deployment is owner-private; installing it does not grant other users access.

- **iPhone/iPad:** open in Safari → Share → Add to Home Screen → keep “Open as Web App” enabled if shown → Add.
- **Android:** open in Chrome → use the in-game installation button when the browser offers an install prompt, or use the browser menu.
- If viewing inside ChatGPT or another app, copy the URL from the installation dialog into Safari or Chrome first.

The manifest requests landscape; orientation support depends on the browser. Offline launches show a reconnect screen, not a playable online table. Authenticated pages and game data are never stored by the service worker. Practice already open in memory can continue without the game API.

## Architecture

React 19 / TypeScript / Vinext on Cloudflare Workers, with a Cloudflare D1 database. Online clients poll approximately every 1.2 seconds. D1 compare-and-swap updates prevent two concurrent moves from overwriting one another. The API sends each player only their own cards until the reveal.

Production identity is supplied by the ChatGPT Sites gateway using `oai-authenticated-user-id`. This header must only be trusted behind that gateway. Do not expose this server directly on another host without replacing or protecting the authentication boundary.

## Local development

Requires Node.js 22.13 or newer (Node 24 recommended) and pnpm 11.25.0. A clean clone defaults to the portable execution profile.

```sh
pnpm install --frozen-lockfile
pnpm run build
pnpm exec wrangler d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_concerned_odin.sql
pnpm run dev
```

Use the local URL printed by the dev server. In portable development only, `/signin-with-chatgpt?return_to=/` simulates a local user. Practice is available independently of the online API. Do not replay an already applied database migration. Local and production databases are separate.

```sh
pnpm run typecheck
pnpm test
pnpm run build
```

## Source map

- `app/page.tsx`: table, practice mode, bidding controls, results and dialogs.
- `app/globals.css`: responsive and landscape styles.
- `app/api/game/route.ts`: authenticated multiplayer API and concurrency control.
- `lib/game.ts`: shared game rules, random dealing, penalties and visibility.
- `db/` and `drizzle/`: database schema and migration history.
- `app/pwa-install.tsx`: install flow and service-worker registration.
- `public/manifest.webmanifest`, `public/sw.js`, `public/offline.html`, `public/icons/`: PWA assets.
- `build/`, `scripts/`, `.openai/hosting.json`: retained Sites build integration.

## Hosting

This repository is the source backup for the existing Sites deployment. A GitHub push alone does not publish the site. The current server uses Cloudflare D1 and Sites authentication; it is not a GitHub Pages static app. Deploy updates through the Sites source/build/deployment workflow and preserve the configured site identity.

No credentials, database contents, installed dependencies, or build outputs belong in Git.

## Current limits

Online play requires internet and access to the Site. There is no automatic turn timeout, replacement of disconnected players, or independent email/password registration yet. A player who disconnects can return with the same account; the current turn waits for them. Browser/device installation and multi-user end-to-end verification remain necessary before a wider release.
