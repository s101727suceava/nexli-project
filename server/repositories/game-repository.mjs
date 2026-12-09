import { db } from '../db.mjs';

const selectAll = db.prepare('SELECT * FROM games ORDER BY popularity DESC, rating DESC');
const selectById = db.prepare('SELECT * FROM games WHERE id = ?');
const selectBySteamAppId = db.prepare('SELECT id FROM games WHERE steam_app_id = ?');
const selectCount = db.prepare('SELECT COUNT(*) AS count FROM games');

// Genres and platforms are kept in SQLite as JSON text and returned to the client as arrays
export function toGame(row) {
  return {
    id: row.id,
    title: row.title,
    genre: JSON.parse(row.genre),
    platforms: JSON.parse(row.platforms),
    rating: row.rating,
    year: row.year,
    popularity: row.popularity,
    description: row.description,
    image: row.image,
  };
}

export const findAllGames = () => selectAll.all().map(toGame);

export function findGameById(id) {
  const row = selectById.get(id);
  return row ? toGame(row) : null;
}

export const findGameIdBySteamAppId = (appId) => selectBySteamAppId.get(appId)?.id ?? null;

export const countGames = () => selectCount.get().count;
