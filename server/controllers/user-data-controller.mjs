import { HttpError, readJsonBody } from '../lib/http.mjs';
import { requireUser } from '../middleware/auth.mjs';
import { getFavoriteIds, replaceUserFavorites, toggleFavorite } from '../services/favorite-service.mjs';
import { getUserPreferences, saveUserPreferences } from '../services/preference-service.mjs';

// Favourites and recommendation settings saved on the user's account
export function getUserData({ req }) {
  const user = requireUser(req, 'Sign in to use community recommendations.');
  return {
    favoriteIds: getFavoriteIds(user.id),
    preferences: getUserPreferences(user.id),
  };
}

export async function saveFavorites({ req }) {
  const user = requireUser(req, 'Sign in to save favorites to your account.');
  const { gameIds } = await readJsonBody(req);
  if (!Array.isArray(gameIds)) throw new HttpError(400, 'Favorites must be a list of game IDs.');
  return { favoriteIds: replaceUserFavorites(user.id, gameIds) };
}

export async function switchFavorite({ req }) {
  const user = requireUser(req, 'Sign in to save favorites to your account.');
  const { gameId } = await readJsonBody(req);
  return { favoriteIds: toggleFavorite(user.id, gameId) };
}

export async function savePreferences({ req }) {
  const user = requireUser(req, 'Sign in to save recommendation preferences.');
  const body = await readJsonBody(req);
  return { preferences: saveUserPreferences(user.id, body) };
}
