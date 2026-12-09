import { addSampleGames } from './memory-db.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { config } from '../config.mjs';
import { importSteamLibrary } from '../services/steam-service.mjs';

// The real Steam API is never called: every test replaces fetch with a stub
const VALID_STEAM_ID = '76561198000000001';

addSampleGames();
config.steamApiKey = 'test-key';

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
