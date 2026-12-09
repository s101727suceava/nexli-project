import { db } from '../db.mjs';

const selectGameIds = db.prepare('SELECT game_id FROM user_favorites WHERE user_id = ?');
const selectOne = db.prepare('SELECT 1 AS found FROM user_favorites WHERE user_id = ? AND game_id = ?');
// The game is added only if it exists in the catalogue
const insertFavorite = db.prepare(
  'INSERT OR IGNORE INTO user_favorites (user_id, game_id) SELECT ?, id FROM games WHERE id = ?',
);
const deleteOne = db.prepare('DELETE FROM user_favorites WHERE user_id = ? AND game_id = ?');
const deleteAll = db.prepare('DELETE FROM user_favorites WHERE user_id = ?');

export const findFavoriteIds = (userId) => selectGameIds.all(userId).map((row) => row.game_id);

export const isFavorite = (userId, gameId) => Boolean(selectOne.get(userId, gameId));

export const addFavorite = (userId, gameId) => insertFavorite.run(userId, gameId);

export const removeFavorite = (userId, gameId) => deleteOne.run(userId, gameId);

export function replaceFavorites(userId, gameIds) {
  deleteAll.run(userId);
  for (const gameId of gameIds) insertFavorite.run(userId, gameId);
}
