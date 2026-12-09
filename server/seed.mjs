import { games as legacyGames } from '../src/data/games.ts';
import { closeDatabase, readCache, saveGames, writeCache } from './seed/catalogue-store.mjs';
import { normalizeTitle, toGameRecord } from './seed/game-record.mjs';
import { loadCandidates, loadDetails, sleep } from './seed/steamspy.mjs';

const goal = 300;

console.log('Fetching SteamSpy catalogue and estimated owners…');
const candidates = await loadCandidates();
console.log(`Loaded ${candidates.length} candidates, ordered by estimated owners.`);

const legacyByTitle = new Map(legacyGames.map((game) => [normalizeTitle(game.title), game]));
const records = new Map(legacyGames.map((game) => [game.id, { ...game, steamAppId: null, source: 'curated' }]));
const importedApps = new Map();
for (const game of readCache()) {
  importedApps.set(String(game.steamAppId), game);
  records.set(game.id, game);
}
if (importedApps.size) console.log(`Resuming from cache (${importedApps.size} games).`);

// SteamSpy does not include release dates or detailed store descriptions for every title
// Keep a few verified Steam Store details for games used as recommendation examples
const metadataOverrides = new Map([
  ['schedule-i', {
    year: 2025,
    description: 'Schedule I is a crime simulation set in Hyland Point. Manufacture and distribute a range of drugs, then expand your operation with properties, businesses, and employees.',
  }],
]);
for (const [id, metadata] of metadataOverrides) {
  const game = records.get(id);
  if (game) Object.assign(game, metadata);
}

let lastCacheWrite = importedApps.size;
let failures = 0;
const saveCache = () => {
  writeCache([...importedApps.values()]);
  lastCacheWrite = importedApps.size;
};

// SteamSpy asks API users to stay within one request per second
let requestSlot = Date.now();
for (let cursor = 0; cursor < candidates.length && importedApps.size < goal; cursor++) {
  const candidate = candidates[cursor];
  const appId = String(candidate.appid);
  if (importedApps.has(appId)) continue;
  const slot = requestSlot;
  requestSlot = Math.max(requestSlot, Date.now()) + 1050;
  if (slot > Date.now()) await sleep(slot - Date.now());
  try {
    const record = toGameRecord(await loadDetails(appId), candidate, { legacyByTitle, records });
    if (!record) continue;
    importedApps.set(appId, record);
    records.set(record.id, record);
    if (importedApps.size - lastCacheWrite >= 10) saveCache();
    if (importedApps.size % 20 === 0) console.log(`Imported ${importedApps.size}/${goal} games…`);
  } catch (error) {
    failures++;
    if (failures <= 10) console.warn(`Skipped app ${appId}: ${error.message}`);
    await sleep(1500);
  }
}
saveCache();

saveGames(records.values());
console.log(`Saved ${records.size} games to server/data/nexli.sqlite (${importedApps.size} ranked Steam titles; ${failures} failed requests).`);
if (records.size < 300) {
  console.error('The database has fewer than 300 games. Re-run npm run seed:games to resume the import.');
  process.exitCode = 1;
}
closeDatabase();
