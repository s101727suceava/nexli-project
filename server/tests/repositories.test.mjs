import { addSampleGames, db } from './memory-db.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { addFavorite, findFavoriteIds } from '../repositories/favorite-repository.mjs';
import { findRecentlyViewed, saveActivity } from '../repositories/activity-repository.mjs';
import { findRecentRecommendations, saveRecommendationList } from '../repositories/recommendation-repository.mjs';
import { createUser } from '../repositories/user-repository.mjs';
import { getSimilarGames, rebuildGameSimilarity } from '../services/similarity-service.mjs';

addSampleGames();
const userId = createUser({ email: 'repo@example.com', name: 'Repo', salt: 'salt', hash: 'hash' });

test('a favourite is saved once and only for games from the catalogue', () => {
  addFavorite(userId, 'portal-2');
  addFavorite(userId, 'portal-2');
  addFavorite(userId, 'not-in-catalogue');
  assert.deepEqual(findFavoriteIds(userId), ['portal-2']);
});

test('a generated recommendation list is stored as history', () => {
  const game = { id: 'hades' };
  saveRecommendationList(userId, 'algorithm', [{ game, score: 87, reasons: ['Matches Action', 'Highly rated'] }]);
  const [saved] = findRecentRecommendations(userId, 10);
  assert.equal(saved.game.title, 'Hades');
  assert.equal(saved.mode, 'algorithm');
  assert.equal(saved.reason, 'Matches Action · Highly rated');
});

test('views of the same game are grouped and their time is added up', () => {
  saveActivity(userId, 'terraria', 'view', 30);
  saveActivity(userId, 'terraria', 'view', 45);
  saveActivity(userId, 'portal-2', 'view', 10);
  const viewed = findRecentlyViewed(userId, 10);
  assert.equal(viewed.length, 2);
  assert.equal(viewed.find((item) => item.game.id === 'terraria').duration, 75);
});

test('similar games share genres and never include the game itself', () => {
  rebuildGameSimilarity();
  const { similar } = getSimilarGames('hades');
  assert.ok(similar.length > 0);
  assert.ok(similar.every((item) => item.game.id !== 'hades' && item.score > 0));
  assert.equal(similar[0].game.id, 'terraria');
  assert.equal(db.prepare("SELECT COUNT(*) AS n FROM game_similarity WHERE game_id = 'portal-2'").get().n, 0);
});
