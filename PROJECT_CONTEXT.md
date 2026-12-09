# Nexli — project context

## Location and status

- Project directory: `C:\Users\Private Person\Downloads\Telegram Desktop\gamesphere\gamesphere`
- Website name: **Nexli**
- React + TypeScript + Vite frontend with a local Node.js HTTP API and SQLite game catalogue.
- The database currently contains 311 games: 300 SteamSpy-ranked picks plus the legacy Nexli records that do not overlap with those picks.
- SteamDB itself is not queried: its FAQ says there is no public API and automated scraping/crawling is prohibited. SteamSpy is used for owner estimates, review counts, tags, and player-count estimates; the catalogue ranks its candidates by estimated owners.
- Database ratings use the positive review share converted to a 0–10 value; popularity is a local score based on review volume and concurrent players. Metadata fields not present in the chosen API are shown as unavailable.
- Latest `npm run build` passes. During the current session, the local dev stack is running on `http://localhost:5173/` (Vite) and `http://127.0.0.1:8000/` (API); processes may stop when this session ends.
- User prefers Ukrainian communication.

## Start and build

```powershell
cd "C:\Users\Private Person\Downloads\Telegram Desktop\gamesphere\gamesphere"
npm install
npm run dev
```

`npm run dev` starts both the HTTP API and Vite. Refresh the 300-game dataset with `npm run seed:games`; SteamSpy enforces a slow request rate and the script caches progress at `server/data/steam-cache.json`. Build with `npm run build`.

## Features

- Home, searchable/filterable catalogue, trending games, recommendations, game detail pages, favorites, player reviews, profiles, login, registration, and light/dark theme switching.
- Catalogue games load from SQLite through `GET /api/games`; Vite proxies `/api` to the Node service at port 8000.
- Favorites, profile edits, account session, reviews, and recommendation preferences remain in browser `localStorage`.
- Recommendation scores are deterministic metadata matches, not an AI model.
- Steam game covers use the Steam CDN; Steam links open a title search in the Steam Store.

## Important files

- `src/App.tsx` — routes only; state lives in hooks.
- `src/pages/` — one file per page (home, catalogue, trending, recommendations, game details, favorites, reviews, profile, sign in).
- `src/components/` — parts of the pages, grouped by page (`home/`, `catalog/`, `recommendations/`, `game/`, `favorites/`, `profile/`).
- `src/hooks/` — theme, catalogue loading, favourites sync, recommendations, game reviews.
- `src/context/CatalogContext.ts` — shared catalogue (games, genres, platforms).
- `src/utils/` — sorting and profile image resizing.
- `src/data/games.ts` — original 23-game fallback and legacy metadata.
- `src/services/api.ts` — frontend API client.
- `src/services/storage.ts` — browser-local persistence.
- `src/services/recommendations.ts` — deterministic ranking.
- `src/components/GameCard.tsx` — shared game card.
- `src/styles.css` — visual design and themes.
- `server/data/nexli.sqlite` — persistent game database.
- `server/db.mjs` — SQLite connection; `server/schema.mjs` — tables (users, sessions, games, user_favorites, user_preferences, reviews, recommendations, user_activity, game_similarity).
- `server/index.mjs` — starts the HTTP server.
- `server/router.mjs` — REST API routes mapped to controllers.
- `server/middleware/auth.mjs` — Bearer token check.
- `server/controllers/` — read the request, call a service, return JSON.
- `server/services/` — validation and business logic (accounts, games, reviews, recommendations, AI ranking, Steam import).
- `server/services/recommendation/` — player profiles, similar players, game scoring.
- `server/services/ai/` — request matching, candidates for the model, Ollama client, checking the model answer.
- `server/repositories/` — SQL queries (prepared statements) for each table.
- `server/lib/` — JSON responses, request body parsing, validation helpers.
- `server/seed.mjs` — SteamSpy import into SQLite; helpers in `server/seed/`.
- `server/tests/` — unit, repository and API tests (`npm test`), run on an in-memory database.
- Sessions expire after 7 days; 5 failed sign-ins for one email block sign-in for 15 minutes (`services/login-limiter.mjs`).
- Recommendation lists are saved as history, game page views are saved in `user_activity`, similar games are calculated at server start (`services/similarity-service.mjs`).
- `scripts/dev.mjs` — runs API and Vite together.
