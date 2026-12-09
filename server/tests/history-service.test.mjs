import { addSampleGames, db } from './memory-db.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { getHistory, recordActivity } from '../services/history-service.mjs';

const SIX_HOURS = 6 * 60 * 60;

addSampleGames();

const insertUser = db.prepare(`INSERT INTO users (email, name, password_salt, password_hash)
  VALUES (?, ?, 'salt', 'hash')`);

// Every test gets its own player, so the views of one test do not affect another
function createPlayer(name) {
  const { lastInsertRowid } = insertUser.run(`${name}@example.com`, name);
  return { id: Number(lastInsertRowid) };
}

const viewedGames = (player) => getHistory(player).recentlyViewed.map((item) => item.game.id);
const totalDuration = (player) => getHistory(player).recentlyViewed[0].duration;

test('only "view" is accepted as an activity type', () => {
  const player = createPlayer('clicker');
  assert.throws(() => recordActivity(player, { gameId: 'hades', actionType: 'purchase' }), { status: 400 });
  assert.deepEqual(viewedGames(player), []);
});

test('a view of a game outside the catalogue returns 404', () => {
  const player = createPlayer('explorer');
  assert.throws(() => recordActivity(player, { gameId: 'unknown-game' }), { status: 404 });
  assert.throws(() => recordActivity(player, { gameId: 42 }), { status: 404 });
});

test('the view time is rounded and kept between 0 and 6 hours', () => {
  const longViewer = createPlayer('long-viewer');
  recordActivity(longViewer, { gameId: 'hades', duration: 100000 });
  assert.equal(totalDuration(longViewer), SIX_HOURS);

  const brokenClient = createPlayer('broken-client');
  recordActivity(brokenClient, { gameId: 'hades', duration: -30 });
  recordActivity(brokenClient, { gameId: 'hades', duration: 'abc' });
  recordActivity(brokenClient, { gameId: 'hades', duration: 12.6 });
  assert.equal(totalDuration(brokenClient), 13);
});

test('history shows the newest view first and only the player\'s own games', () => {
  const player = createPlayer('collector');
  const otherPlayer = createPlayer('neighbour');
  recordActivity(player, { gameId: 'hades' });
  recordActivity(player, { gameId: 'portal-2' });
  recordActivity(otherPlayer, { gameId: 'terraria' });

  assert.deepEqual(viewedGames(player), ['portal-2', 'hades']);
  assert.deepEqual(getHistory(player).recommendations, []);
});
