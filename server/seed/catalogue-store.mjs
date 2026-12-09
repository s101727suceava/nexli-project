import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { db } from '../db.mjs';

const cachePath = resolve('server/data/steam-cache.json');

// Games imported in an earlier run, so an interrupted import can continue
export function readCache() {
  if (!existsSync(cachePath)) return [];
  try {
    return JSON.parse(readFileSync(cachePath, 'utf8'));
  } catch {
    console.warn('Ignoring invalid import cache.');
    return [];
  }
}

export function writeCache(games) {
  writeFileSync(cachePath, JSON.stringify(games));
}

const insert = db.prepare(`INSERT INTO games (id, steam_app_id, title, genre, platforms, rating, year, popularity, description, image, source, updated_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
  ON CONFLICT(id) DO UPDATE SET steam_app_id=excluded.steam_app_id, title=excluded.title, genre=excluded.genre, platforms=excluded.platforms, rating=excluded.rating, year=excluded.year, popularity=excluded.popularity, description=excluded.description, image=excluded.image, source=excluded.source, updated_at=CURRENT_TIMESTAMP`);

// Replaces the whole catalogue in one transaction
export function saveGames(games) {
  db.exec('BEGIN IMMEDIATE');
  try {
    db.exec('DELETE FROM games');
    for (const game of games) insert.run(
      game.id, game.steamAppId, game.title, JSON.stringify(game.genre), JSON.stringify(game.platforms), game.rating,
      game.year, game.popularity, game.description, game.image, game.source,
    );
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

export function closeDatabase() {
  db.close();
}
