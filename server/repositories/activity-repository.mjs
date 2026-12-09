import { db } from '../db.mjs';
import { toGame } from './game-repository.mjs';

const insertActivity = db.prepare('INSERT INTO user_activity (user_id, game_id, action_type, duration) VALUES (?, ?, ?, ?)');

// The last view of each game, newest first
const selectRecentlyViewed = db.prepare(`
  SELECT games.*, MAX(user_activity.created_at) AS viewed_at, SUM(user_activity.duration) AS total_duration
  FROM user_activity
  JOIN games ON games.id = user_activity.game_id
  WHERE user_activity.user_id = ? AND user_activity.action_type = 'view'
  GROUP BY games.id
  ORDER BY viewed_at DESC, MAX(user_activity.id) DESC
  LIMIT ?`);

export const saveActivity = (userId, gameId, actionType, duration) =>
  insertActivity.run(userId, gameId, actionType, duration);

export const findRecentlyViewed = (userId, limit) =>
  selectRecentlyViewed.all(userId, limit).map((row) => ({
    game: toGame(row),
    date: row.viewed_at,
    duration: row.total_duration,
  }));
