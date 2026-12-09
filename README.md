# Nexli

A React + TypeScript game discovery site backed by a local SQLite catalogue and a small Node.js HTTP API.

## Requirements

- Node.js 24 or newer (uses the built-in `node:sqlite` module)
- npm

## Start locally

```sh
npm install
npm run dev
```

This starts the API on `http://127.0.0.1:8000` and Vite on the URL it prints (normally `http://localhost:5173`). The Vite proxy forwards `/api` requests to the SQLite API.

The checked-in database contains 311 games: 300 Steam catalogue picks ranked by SteamSpy's estimated owner counts, plus the original Nexli entries retained for compatibility. Ratings are derived from the positive-review share in SteamSpy; popularity is a local ranking score based on review volume and concurrent-player estimates. SteamSpy owner and player estimates are not exact sales or popularity measurements. The original 23 games retain their curated descriptions, ratings, platforms, and release years; additional rows contain SteamSpy genres/review metadata and Steam artwork, with release year shown as unavailable when it was not supplied by the selected data source.

### Local AI recommendations

The For You page has separate Algorithm and AI modes. The built-in algorithm ranks candidates from a user's favorites and genres, opt-in community favorites, catalogue ratings, Nexli reviews, popularity, and known release years. In AI mode, the user can optionally describe what they want in plain language (up to 600 characters); when Ollama is running on the same computer, its local model ranks the candidate list using that request. It cannot add games or facts outside the catalogue. If Ollama is stopped or the model is missing, the built-in ranking continues to work. Install Ollama for Windows, then run `ollama pull qwen3.5:4b`. The default endpoint and model can be changed with `OLLAMA_URL` and `OLLAMA_MODEL` in `.env`; restart Nexli after editing these values. Model downloads require internet once, while recommendation prompts are sent only to the local Ollama service. Release-year signals use the years available in Nexli's catalogue; the SteamSpy import does not provide a date for every title.

Signed-in users can publish one review per game; updating it replaces their previous review. Published reviews are stored in SQLite and contribute to recommendation scores and local AI context. Guests can still write browser-only reviews, but those do not count toward community recommendations.

### Importing a player's Steam library

Create a Steam Web API key at <https://steamcommunity.com/dev/apikey>, then put it in `.env` as `STEAM_API_KEY=your_key`. This is configured once by the site owner and is never entered by visitors. The local `.env` file is ignored by Git. Restart `npm run dev` after adding the key. Visitors can then open Favorites and enter only their 17-digit SteamID64. No Nexli account is required for this import. Their Steam profile and Game Details must be public; matching games from the Nexli catalogue are added to Favorites in that browser.

To refresh the 300 Steam picks from SteamSpy (takes several minutes because its API is rate-limited):

```sh
npm run seed:games
```

The import cache is stored in `server/data/steam-cache.json` so an interrupted import can resume. The final catalogue is stored in `server/data/nexli.sqlite`.

## API

- `GET /api/health` — status and catalogue count.
- `GET /api/games` — catalogue; supports `search`, `genre`, `platform`, `minRating`, `sort`, `limit`, and `offset` query parameters.
- `GET /api/games/:id` — one game record.
- `POST /api/auth/register` and `/api/auth/login` — create an account or sign in.
- `PATCH /api/profile` — update a signed-in user's profile.
- `GET /api/user-data` — load the signed-in user's saved games and recommendation preferences.
- `PUT /api/user/favorites` and `POST /api/user/favorites/toggle` — store favorites for an account.
- `PUT /api/user/preferences` — save genres, platforms, rating threshold, and community-sharing choice.
- `GET /api/recommendations` and `POST /api/recommendations` — return separate personalized algorithm and AI lists; the POST body may contain a plain-language `prompt`.
- `GET /api/games/:id/reviews` and `POST /api/games/:id/reviews` — view community reviews and publish a signed-in user's review.
- `POST /api/steam/import` — import matching games from a public Steam library (requires `STEAM_API_KEY`).

The frontend loads the API catalogue on startup and falls back to the original 23 bundled entries if the API is unavailable. Accounts, unique nicknames, profile details, signed-in users' favorites, published reviews, and recommendation preferences are stored in SQLite; passwords are hashed on the server. Session tokens are stored in the browser. Guest favorites, reviews, and guest recommendation preferences remain in browser `localStorage`. Users can opt in to contributing their favorites and genres anonymously to community recommendations.

## Tests

The tests use the built-in Node.js test runner (`node:test`), so no extra packages are needed.

```sh
npm test                                          # all tests
node --test server/tests/steam-service.test.mjs   # one file
```

Every integration test file imports `server/tests/memory-db.mjs` first. It switches the app to an SQLite database in memory and turns AI mode off, so the tests never change `server/data/nexli.sqlite`, never call Ollama and never need internet access (the Steam API is replaced with a stub).

| File | Kind | What it checks |
| --- | --- | --- |
| `recommendation-score.test.mjs` | unit | score weights, the 0–99 range, Jaccard similarity |
| `game-scoring.test.mjs` | unit | at most 3 games per genre and 12 in total, score reasons, recent releases |
| `http.test.mjs` | unit | `HttpError`, `sendJson`, bearer tokens, reading JSON bodies in chunks and the size limit |
| `auth-service.test.mjs` | integration | registration, sign-in, the login limiter, session expiry |
| `review-service.test.mjs` | integration | review rules and replacing a player's review |
| `repositories.test.mjs` | integration | favorites, recommendation history and views stored in SQLite |
| `history-service.test.mjs` | integration | recording game views, the 6-hour limit, each player's own history |
| `similarity-service.test.mjs` | integration | four similar games per game, rating tie-break, rebuilding the table |
| `steam-service.test.mjs` | integration | SteamID64 validation, Steam errors, matching a library to the catalogue |
| `api.test.mjs` | integration | the real HTTP server: 404/405, tokens, bad JSON, malformed paths, a full user flow |
