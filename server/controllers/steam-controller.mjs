import { readJsonBody } from '../lib/http.mjs';
import { importSteamLibrary } from '../services/steam-service.mjs';

// The matching game IDs are returned to the client, which adds them to the favourites
export async function importLibrary({ req }) {
  const { steamId } = await readJsonBody(req);
  return importSteamLibrary(steamId);
}
