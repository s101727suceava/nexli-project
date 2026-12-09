import { config } from '../config.mjs';
import { HttpError } from '../lib/http.mjs';
import { findGameIdBySteamAppId } from '../repositories/game-repository.mjs';

const OWNED_GAMES_URL = 'https://api.steampowered.com/IPlayerService/GetOwnedGames/v1/';

// Reads a public Steam library and returns the Nexli games that are in it
// The key stays on the server; the profile and its game details must be public
export async function importSteamLibrary(steamId) {
  if (!config.steamApiKey) {
    console.warn('Steam library import requested, but STEAM_API_KEY is not configured.');
    throw new HttpError(503, 'Steam import is temporarily unavailable. Please try again later.');
  }

  const id = String(steamId || '').trim();
  if (!/^\d{17}$/.test(id)) throw new HttpError(400, 'Enter a 17-digit SteamID64.');

  const params = new URLSearchParams({
    key: config.steamApiKey,
    steamid: id,
    include_appinfo: 'false',
    include_played_free_games: 'true',
  });

  let payload;
  try {
    const response = await fetch(`${OWNED_GAMES_URL}?${params}`);
    if (!response.ok) throw new HttpError(502, 'Steam could not return the game library. Check that the profile is public.');
    payload = await response.json();
  } catch (error) {
    if (error instanceof HttpError) throw error;
    throw new HttpError(502, error instanceof Error ? error.message : 'Steam import failed.');
  }

  const ownedGames = payload?.response?.games;
  if (!Array.isArray(ownedGames)) {
    throw new HttpError(422, 'Steam returned no public game library. Make sure Game details are public.');
  }

  const matched = new Set();
  for (const game of ownedGames) {
    const gameId = findGameIdBySteamAppId(Number(game.appid));
    if (gameId) matched.add(gameId);
  }
  return { gameIds: [...matched], ownedCount: ownedGames.length, matchedCount: matched.size };
}
