import { db } from '../db.mjs';

const selectForGame = db.prepare(`
  SELECT reviews.id, users.name AS username, reviews.rating, reviews.text, reviews.created_at AS date
  FROM reviews
  JOIN users ON users.id = reviews.user_id
  WHERE reviews.game_id = ?
  ORDER BY reviews.created_at DESC
  LIMIT 100`);
const selectStats = db.prepare('SELECT game_id, COUNT(*) AS count, AVG(rating) AS average FROM reviews GROUP BY game_id');
// One review per user and game: a second review replaces the first one
const upsertReview = db.prepare(`
  INSERT INTO reviews (id, user_id, game_id, rating, text)
  VALUES (?, ?, ?, ?, ?)
  ON CONFLICT(user_id, game_id) DO UPDATE SET
    rating = excluded.rating,
    text = excluded.text,
    created_at = CURRENT_TIMESTAMP`);

export const findReviewsForGame = (gameId) => selectForGame.all(gameId);

// Map: game id -> { count, average } for all reviewed games
export const findReviewStats = () => new Map(selectStats.all().map((row) => [row.game_id, row]));

export const saveReview = ({ id, userId, gameId, rating, text }) => upsertReview.run(id, userId, gameId, rating, text);
