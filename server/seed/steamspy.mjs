// Requests to the public SteamSpy API

const headers = { 'User-Agent': 'NexliGameCatalog/1.0 (local thesis project)' };

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function getJson(url) {
  const response = await fetch(url, { headers, signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  return response.json();
}

function ownerCount(value) {
  return Number(String(value || '').split(' .. ')[0].replace(/,/g, '')) || 0;
}

// Games with at least 25 reviews, the most owned first
export async function loadCandidates() {
  const raw = await getJson('https://steamspy.com/api.php?request=all&page=0');
  return Object.values(raw)
    .filter((game) => Number(game.appid) > 0 && game.name && Number(game.positive) + Number(game.negative) >= 25)
    .sort((a, b) => ownerCount(b.owners) - ownerCount(a.owners));
}

export function loadDetails(appId) {
  return getJson(`https://steamspy.com/api.php?request=appdetails&appid=${appId}`);
}
