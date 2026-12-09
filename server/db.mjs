import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { SCHEMA } from './schema.mjs';

// NEXLI_DB=:memory: is used by the tests, so they never touch the real database file
const inMemory = process.env.NEXLI_DB === ':memory:';
export const databasePath = inMemory ? ':memory:' : resolve(process.env.NEXLI_DB || 'server/data/nexli.sqlite');
if (!inMemory) mkdirSync(dirname(databasePath), { recursive: true });

export const db = new DatabaseSync(databasePath);
db.exec(`
  PRAGMA journal_mode = ${inMemory ? 'MEMORY' : 'WAL'};
  PRAGMA foreign_keys = ON;
`);
db.exec(SCHEMA);
