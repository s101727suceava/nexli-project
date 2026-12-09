import { HttpError } from '../lib/http.mjs';
import { countGames, findAllGames, findGameById } from '../repositories/game-repository.mjs';

const sorters = {
  popularity: (a, b) => b.popularity - a.popularity || b.rating - a.rating,
  rating: (a, b) => b.rating - a.rating || b.popularity - a.popularity,
  year: (a, b) => b.year - a.year || b.popularity - a.popularity,
  title: (a, b) => a.title.localeCompare(b.title),
};

export function searchGames({ search = '', genre, platform, minRating = 0, sort = 'popularity', offset = 0, limit = 500 }) {
  const phrase = search.trim().toLocaleLowerCase();
  const games = findAllGames()
    .filter((game) => !phrase || game.title.toLocaleLowerCase().includes(phrase))
    .filter((game) => !genre || game.genre.includes(genre))
    .filter((game) => !platform || game.platforms.includes(platform))
    .filter((game) => game.rating >= minRating)
    .sort(sorters[sort] || sorters.popularity);

  return { total: games.length, games: games.slice(offset, offset + limit) };
}

export function getGame(id) {
  const game = findGameById(id);
  if (!game) throw new HttpError(404, 'Game not found');
  return game;
}

export const getCatalogueSize = () => countGames();
