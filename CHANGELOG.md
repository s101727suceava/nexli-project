# Changelog

Changes made after the project was put under version control.
Each group was developed on its own branch and merged into `main`.

## Fixed

- **API stopped on a malformed address** (`fix/router-malformed-path`).
  A request such as `GET /api/games/%E0%A4` made `decodeURIComponent` throw
  outside the `try` block in `server/router.mjs`, which ended the whole API
  process. The path is now decoded inside `try` and the client gets `400`.
- **Broken Polish letters in request bodies** (`test/http-helpers`).
  `readJsonBody` decoded every chunk of the body separately, so a two-byte
  letter such as "ż" split between two chunks became two broken characters.
  The body is now collected as bytes and decoded once; the size limit counts
  bytes and nothing more is kept after it is exceeded.

## Changed

- Path parameter decoding moved to its own function, `decodePathParams`.

## Tests added

- `game-scoring.test.mjs` – genre diversity of the For You list, score reasons.
- `steam-service.test.mjs` – Steam library import with a stubbed Steam API.
- `history-service.test.mjs` – game views and each player's history.
- `similarity-service.test.mjs` – the four most similar games per game.
- `http.test.mjs` – HTTP helpers, including regression tests for the fixes above.
- `api.test.mjs` – regression test for malformed paths on the real HTTP server.
