import { db } from '../db.mjs';
import { toGame } from './game-repository.mjs';

const insertPair = db.prepare('INSERT INTO game_similarity (game_id, similar_game_id, score) VALUES (?, ?, ?)');
const selectSimilar = db.prepare(`
  SELECT games.*, game_similarity.score AS similarity
  FROM game_similarity
  JOIN games ON games.id = game_similarity.similar_game_id
  WHERE game_similarity.game_id = ?
  ORDER BY game_similarity.score DESC, games.rating DESC`);

// The whole table is replaced, because it is calculated again from the catalogue
export function replaceSimilarity(pairs) {
  db.exec('BEGIN');
  try {
    db.exec('DELETE FROM game_similarity');
    for (const pair of pairs) insertPair.run(pair.gameId, pair.similarGameId, pair.score);
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

export const findSimilarGames = (gameId) =>
  selectSimilar.all(gameId).map((row) => ({ game: toGame(row), score: row.similarity }));
