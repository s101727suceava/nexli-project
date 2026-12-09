import { HttpError } from '../lib/http.mjs';
import { findAllGames, findGameById } from '../repositories/game-repository.mjs';
import { findSimilarGames, replaceSimilarity } from '../repositories/similarity-repository.mjs';
import { jaccard } from './recommendation-score.mjs';

const SIMILAR_PER_GAME = 4;

// For every game the four games with the most similar genres are kept
// (Jaccard similarity), ties are decided by rating and popularity
export function rebuildGameSimilarity() {
  const games = findAllGames();
  const pairs = [];
  for (const game of games) {
    const genres = new Set(game.genre);
    games
      .filter((other) => other.id !== game.id)
      .map((other) => ({ other, score: jaccard(genres, new Set(other.genre)) }))
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score || b.other.rating - a.other.rating || b.other.popularity - a.other.popularity)
      .slice(0, SIMILAR_PER_GAME)
      .forEach((item) => pairs.push({ gameId: game.id, similarGameId: item.other.id, score: Number(item.score.toFixed(3)) }));
  }
  replaceSimilarity(pairs);
  return pairs.length;
}

export function getSimilarGames(gameId) {
  if (!findGameById(gameId)) throw new HttpError(404, 'Game not found');
  return { similar: findSimilarGames(gameId) };
}
