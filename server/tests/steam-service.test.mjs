import { addSampleGames, db } from './memory-db.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { config } from '../config.mjs';
import { importSteamLibrary } from '../services/steam-service.mjs';

// The real Steam API is never called: every test replaces fetch with a stub
const VALID_STEAM_ID = '76561198000000001';

addSampleGames();
config.steamApiKey = 'test-key';

// Steam app IDs of two sample games; the other sample games are not on Steam
const setSteamAppId = db.prepare('UPDATE games SET steam_app_id = ? WHERE id = ?');
setSteamAppId.run(620, 'portal-2');
setSteamAppId.run(105600, 'terraria');

function stubSteamResponse(t, { ok = true, payload = {} } = {}) {
  return t.mock.method(globalThis, 'fetch', async () => ({ ok, json: async () => payload }));
}

test('a SteamID64 that is not 17 digits is rejected before calling Steam', async (t) => {
  const fetchStub = stubSteamResponse(t);
  for (const steamId of ['', '12345', '7656119800000000x', '765611980000000012']) {
    await assert.rejects(importSteamLibrary(steamId), { status: 400 });
  }
  assert.equal(fetchStub.mock.callCount(), 0);
});

test('without a Steam API key the import is unavailable with 503', async (t) => {
  t.mock.method(console, 'warn', () => {});
  config.steamApiKey = '';
  t.after(() => { config.steamApiKey = 'test-key'; });
  await assert.rejects(importSteamLibrary(VALID_STEAM_ID), { status: 503 });
});

test('an error status from Steam is reported as 502', async (t) => {
  stubSteamResponse(t, { ok: false });
  await assert.rejects(importSteamLibrary(VALID_STEAM_ID), { status: 502, message: /profile is public/ });
});

test('a library without a games list (private profile) returns 422', async (t) => {
  stubSteamResponse(t, { payload: { response: {} } });
  await assert.rejects(importSteamLibrary(VALID_STEAM_ID), { status: 422 });
});

test('owned games are matched to the catalogue, each game once', async (t) => {
  const fetchStub = stubSteamResponse(t, {
    payload: { response: { games: [{ appid: 620 }, { appid: 105600 }, { appid: 620 }, { appid: 999999 }] } },
  });
  const result = await importSteamLibrary(` ${VALID_STEAM_ID} `);

  assert.deepEqual(result.gameIds.sort(), ['portal-2', 'terraria']);
  assert.equal(result.ownedCount, 4);
  assert.equal(result.matchedCount, 2);

  const requestUrl = new URL(fetchStub.mock.calls[0].arguments[0]);
  assert.equal(requestUrl.searchParams.get('steamid'), VALID_STEAM_ID);
});

test('a library with no catalogue games returns an empty list', async (t) => {
  stubSteamResponse(t, { payload: { response: { games: [{ appid: 1 }] } } });
  assert.deepEqual(await importSteamLibrary(VALID_STEAM_ID), { gameIds: [], ownedCount: 1, matchedCount: 0 });
});
