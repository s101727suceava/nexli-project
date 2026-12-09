import { db } from '../db.mjs';
import { toGame } from './game-repository.mjs';

const insertItem = db.prepare('INSERT INTO recommendations (user_id, game_id, mode, score, reason) VALUES (?, ?, ?, ?, ?)');
const selectRecent = db.prepare(`
  SELECT recommendations.mode, recommendations.score, recommendations.reason, recommendations.created_at, games.*
  FROM recommendations
  JOIN games ON games.id = recommendations.game_id
  WHERE recommendations.user_id = ?
  ORDER BY recommendations.created_at DESC, recommendations.id ASC
  LIMIT ?`);

// One generated list is saved in a single transaction
export function saveRecommendationList(userId, mode, items) {
  if (!items.length) return;
  db.exec('BEGIN');
  try {
    for (const item of items) insertItem.run(userId, item.game.id, mode, item.score, item.reasons.join(' · '));
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

export const findRecentRecommendations = (userId, limit) =>
  selectRecent.all(userId, limit).map((row) => ({
    game: toGame(row),
    mode: row.mode,
    score: row.score,
    reason: row.reason,
    date: row.created_at,
  }));
