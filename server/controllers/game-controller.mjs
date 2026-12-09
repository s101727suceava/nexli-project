import { getSimilarGames } from '../services/similarity-service.mjs';
import { getCatalogueSize, getGame, searchGames } from '../services/game-service.mjs';

export function getHealth() {
  return { status: 'ok', games: getCatalogueSize() };
}

// GET /api/games?search=&genre=&platform=&minRating=&sort=&offset=&limit=
export function listGames({ url }) {
  const query = url.searchParams;
  return searchGames({
    search: query.get('search') || '',
    genre: query.get('genre'),
    platform: query.get('platform'),
    minRating: Number(query.get('minRating') || 0),
    sort: query.get('sort') || 'popularity',
    offset: Math.max(0, Number(query.get('offset') || 0)),
    limit: Math.min(500, Math.max(1, Number(query.get('limit') || 500))),
  });
}

export function getGameDetails({ params }) {
  return getGame(params.id);
}

export function listSimilarGames({ params }) {
  return getSimilarGames(params.id);
}
