import { db } from '../db.mjs';

const selectPreferences = db.prepare(`
  SELECT genres, platforms, min_rating AS minRating, share_for_recommendations AS share
  FROM user_preferences WHERE user_id = ?`);
const upsertPreferences = db.prepare(`
  INSERT INTO user_preferences (user_id, genres, platforms, min_rating, share_for_recommendations)
  VALUES (?, ?, ?, ?, ?)
  ON CONFLICT(user_id) DO UPDATE SET
    genres = excluded.genres,
    platforms = excluded.platforms,
    min_rating = excluded.min_rating,
    share_for_recommendations = excluded.share_for_recommendations,
    updated_at = CURRENT_TIMESTAMP`);

const EMPTY_PREFERENCES = { genres: [], platforms: [], minRating: 0, shareForRecommendations: false };

export function findPreferences(userId) {
  const row = selectPreferences.get(userId);
  if (!row) return { ...EMPTY_PREFERENCES };
  return {
    genres: JSON.parse(row.genres),
    platforms: JSON.parse(row.platforms),
    minRating: row.minRating,
    shareForRecommendations: Boolean(row.share),
  };
}

export function savePreferences(userId, { genres, platforms, minRating, shareForRecommendations }) {
  upsertPreferences.run(
    userId,
    JSON.stringify(genres),
    JSON.stringify(platforms),
    minRating,
    shareForRecommendations ? 1 : 0,
  );
}
