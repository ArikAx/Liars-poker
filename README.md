# פוקר שקרני · Liar’s Poker

Hebrew RTL multiplayer card game for 2–10 players, now prepared for **Vercel + Supabase**.

**[מדריך העלאה מלא בעברית](docs/VERCEL_SETUP_HE.md)** · [Database setup](supabase/setup.sql) · [Environment example](.env.example)

## Deploy

The Vercel migration is on `vercel-ready`, with a reviewable pull request to `main`. Select this branch for production (Vercel Settings → Environments → Production → Branch Tracking). The original Sites source remains on `main` until the migration is merged.

1. Create a Supabase project and run `supabase/setup.sql` in its SQL Editor.
2. Import `ArikAx/Liars-poker` into Vercel, using the `vercel-ready` branch, Next.js preset, root directory, Node 24, `npm ci`, and `npm run build`. Leave output directory at its Next.js default.
3. Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and server-only `SUPABASE_SECRET_KEY` in Vercel.
4. Configure Supabase Site URL, email templates and SMTP as described in the Hebrew guide. Email confirmation and recovery use `/auth/confirm` with token hashes.

This is a dynamic Next.js application, not a GitHub Pages static export. No ChatGPT account or Cloudflare D1 binding is required on Vercel. The old Sites deployment is separate and is not modified by this repository update.

## Local development

Node 24.x and npm:

```sh
npm ci
cp .env.example .env.local
# Fill in your development Supabase credentials and run supabase/setup.sql there.
npm run dev
```

Then open http://localhost:3000. Practice mode runs locally; online play requires the configured database and user sessions.

```sh
npm run typecheck
npm test
npm run build
npm start
```

## Architecture and privacy

- Next.js App Router on the Node.js runtime; React 19 and TypeScript.
- Supabase Auth: email/password registration, confirmation, login, logout and password recovery.
- Only Route Handlers access authentication. They verify claims and refresh sessions using `@supabase/ssr`, storing cookies with HttpOnly, SameSite=Lax and Secure in production. No browser auth client or middleware is needed because no authenticated Server Component reads sessions.
- Supabase PostgreSQL stores one shared table state. Optimistic version matching makes updates atomic and rejects stale concurrent actions.
- The database table denies direct access to `anon` and `authenticated` roles. Only the server's Supabase secret can read all hands. Browser responses are filtered per player until reveal.
- The server ignores all client-provided identity headers, including old Sites headers.
- API responses use `private, no-store`. The PWA worker caches only offline assets, never game data, login flows or authenticated HTML.

## Game

Each player starts with four cards. Declare a combination believed to exist across everyone's hands, raise the last declaration, or challenge. The round loser loses one card. At zero cards they leave; the last player wins. There are ten custom combination categories and no straights or flushes.

The app includes a landscape mobile layout, round-results grid, editable next-round bid, local practice against two bots, and PWA installation. Install from the new Vercel URL after deployment; a previously installed Sites icon does not migrate automatically.

## Current limits

One shared table, polling approximately every 1.2 seconds, no automatic turn timeouts or replacement for disconnected players. Online sessions, users and game state are new for this deployment, not imported from Sites. Production Supabase, SMTP, real multi-user and device installation checks require your configured services.

Use a separate Supabase project for Preview deployments to keep test moves out of the production game. Do not publish secret keys or add public read policies to `game_state`.
