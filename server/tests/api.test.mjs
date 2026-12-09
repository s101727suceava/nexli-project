import { addSampleGames } from './memory-db.mjs';
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { handleRequest } from '../router.mjs';

addSampleGames();
let server;
let base;

before(async () => {
  server = createServer(handleRequest);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${server.address().port}/api`;
});
after(() => server.close());

async function call(path, { method = 'GET', body, token } = {}) {
  const response = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: response.status, data: await response.json() };
}

test('unknown paths return 404 and unsupported methods return 405', async () => {
  assert.equal((await call('/nothing-here')).status, 404);
  assert.equal((await call('/games', { method: 'DELETE' })).status, 405);
});

test('account data is not available without a token', async () => {
  const { status, data } = await call('/user-data');
  assert.equal(status, 401);
  assert.ok(data.error);
});

test('invalid JSON in the request body returns 400', async () => {
  const response = await fetch(`${base}/auth/login`, { method: 'POST', body: '{not json' });
  assert.equal(response.status, 400);
});

test('register, add a favourite, get recommendations and see them in history', async () => {
  const registered = await call('/auth/register', {
    method: 'POST',
    body: { email: 'flow@example.com', name: 'Flow', password: 'flow-password' },
  });
  assert.equal(registered.status, 200);
  const token = registered.data.token;

  const favorite = await call('/user/favorites/toggle', { method: 'POST', token, body: { gameId: 'stardew-valley' } });
  assert.deepEqual(favorite.data.favoriteIds, ['stardew-valley']);

  const recs = await call('/recommendations', { token });
  assert.equal(recs.status, 200);
  assert.equal(recs.data.engine, 'algorithm');
  const ids = recs.data.algorithmRecommendations.map((item) => item.game.id);
  assert.ok(!ids.includes('stardew-valley'));
  assert.ok(recs.data.algorithmRecommendations.every((item) => item.score >= 0 && item.score <= 99));

  const history = await call('/user/history', { token });
  assert.equal(history.data.recommendations.length, ids.length);
});

test('a malformed path returns 400 and the server keeps working', async () => {
  const broken = await call('/games/%E0%A4');
  assert.equal(broken.status, 400);
  assert.match(broken.data.error, /invalid characters/);

  const encoded = await call('/games/portal%2D2');
  assert.equal(encoded.status, 200);
  assert.equal((await call('/health')).status, 200);
});
