import { addSampleGames, db } from './memory-db.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { getSimilarGames, rebuildGameSimilarity } from '../services/similarity-service.mjs';

addSampleGames();

// Extra games, so that Hades has more than four games with common genres
const EXTRA_GAMES = [
  ['action-rpg-top', ['Action', 'RPG'], 9.9],
  ['action-rpg-low', ['RPG', 'Action'], 7.0],
  ['pure-rpg', ['RPG'], 8.0],
  ['puzzle-box', ['Puzzle'], 8.0],
];
const insertGame = db.prepare(`INSERT INTO games (id, title, genre, platforms, rating, year, popularity, description, image)
  VALUES (?, ?, ?, '["PC"]', ?, 2020, 50, '', '')`);
for (const [id, genre, rating] of EXTRA_GAMES) insertGame.run(id, id, JSON.stringify(genre), rating);

const countPairs = () => db.prepare('SELECT COUNT(*) AS n FROM game_similarity').get().n;
const similarTo = (gameId) => getSimilarGames(gameId).similar.map((item) => [item.game.id, item.score]);

test('each game keeps the four games with the most similar genres', () => {
  rebuildGameSimilarity();
  // Equal scores are ordered by rating; Stardew Valley (1/3) is the fifth one and is left out
  assert.deepEqual(similarTo('hades'), [
    ['action-rpg-top', 1],
    ['action-rpg-low', 1],
    ['terraria', 0.667],
    ['pure-rpg', 0.5],
  ]);
});

test('rebuilding replaces the old pairs instead of adding to them', () => {
  db.prepare("INSERT OR IGNORE INTO game_similarity (game_id, similar_game_id, score) VALUES ('portal-2', 'hades', 0.9)").run();
  const pairCount = rebuildGameSimilarity();

  assert.equal(pairCount, countPairs());
  assert.deepEqual(similarTo('portal-2'), [['puzzle-box', 1]]);
});

test('similar games of a game outside the catalogue return 404', () => {
  assert.throws(() => getSimilarGames('missing-game'), { status: 404 });
});
