import { HttpError } from '../lib/http.mjs';
import { normalizeStringList } from '../lib/validation.mjs';
import { findGameById } from '../repositories/game-repository.mjs';
import {
  addFavorite,
  findFavoriteIds,
  isFavorite,
  removeFavorite,
  replaceFavorites,
} from '../repositories/favorite-repository.mjs';

export const getFavoriteIds = (userId) => findFavoriteIds(userId);

export function replaceUserFavorites(userId, gameIds) {
  replaceFavorites(userId, normalizeStringList(gameIds, 500));
  return findFavoriteIds(userId);
}

export function toggleFavorite(userId, gameId) {
  const id = String(gameId || '');
  if (!findGameById(id)) throw new HttpError(404, 'Game not found.');

  if (isFavorite(userId, id)) removeFavorite(userId, id);
  else addFavorite(userId, id);

  return findFavoriteIds(userId);
}
