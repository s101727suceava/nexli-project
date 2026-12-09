import { createServer } from 'node:http';
import { config } from './config.mjs';
import { db } from './db.mjs';
import { handleRequest } from './router.mjs';
import { countGames } from './repositories/game-repository.mjs';
import { rebuildGameSimilarity } from './services/similarity-service.mjs';

// Similar games are calculated once at start, because the catalogue changes only after an import
rebuildGameSimilarity();

const server = createServer(handleRequest);

server.listen(config.port, '127.0.0.1', () => {
  console.log(`Nexli API ready at http://127.0.0.1:${config.port} (${countGames()} games)`);
});

// Close the HTTP server and the database before the process ends
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => server.close(() => {
    db.close();
    process.exit(0);
  }));
}
