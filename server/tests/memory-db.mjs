// Imported first by every test file: the tests use a database in memory
// and AI mode is turned off, so no real data is changed
process.env.NEXLI_DB = ':memory:';
process.env.OLLAMA_DISABLED = '1';

const { db } = await import('../db.mjs');

const SAMPLE_GAMES = [
  ['stardew-valley', 'Stardew Valley', ['Simulation', 'RPG'], ['PC', 'Switch'], 9.8, 2016, 95],
  ['terraria', 'Terraria', ['Action', 'Adventure', 'RPG'], ['PC'], 9.7, 2011, 93],
  ['hades', 'Hades', ['Action', 'RPG'], ['PC', 'Switch'], 9.5, 2020, 88],
  ['cities-skylines', 'Cities: Skylines', ['Simulation', 'Strategy'], ['PC'], 9.1, 2015, 85],
  ['portal-2', 'Portal 2', ['Puzzle'], ['PC'], 9.8, 2011, 90],
];

export function addSampleGames() {
  const insert = db.prepare(`INSERT INTO games (id, title, genre, platforms, rating, year, popularity, description, image)
    VALUES (?, ?, ?, ?, ?, ?, ?, '', '')`);
  for (const [id, title, genre, platforms, rating, year, popularity] of SAMPLE_GAMES) {
    insert.run(id, title, JSON.stringify(genre), JSON.stringify(platforms), rating, year, popularity);
  }
}

export { db };
