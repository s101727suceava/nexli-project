// Simple keyword matching between the player request and catalogue data

const IGNORED_WORDS = new Set([
  'game', 'games', 'play', 'player', 'players', 'recommend', 'recommendation', 'recommendations',
  'want', 'with', 'from', 'that', 'this', 'something', 'looking', 'find', 'need', 'please', 'into', 'your',
  'можно', 'найди', 'игру', 'игра', 'игры', 'посоветуй', 'хочу', 'чтобы', 'которую', 'пожалуйста',
]);

// Words in the request that point to a genre, e.g. "cozy" -> Casual, Simulation
const GENRE_HINTS = [
  { terms: ['relax', 'calm', 'cozy', 'peaceful', 'chill', 'спокой', 'расслаб', 'уютн'], genres: ['Casual', 'Simulation'] },
  { terms: ['story', 'narrative', 'plot', 'сюжет', 'истори'], genres: ['Adventure', 'RPG'] },
  { terms: ['indie', 'independent', 'инди'], genres: ['Indie'] },
  { terms: ['strategy', 'tactical', 'стратег', 'тактик'], genres: ['Strategy'] },
  { terms: ['horror', 'scary', 'страш', 'ужас'], genres: ['Horror'] },
  { terms: ['shooter', 'shooting', 'стрелял', 'шутер'], genres: ['Shooter'] },
];

// Stem of a word: 6 letters for long words, 4 for short ones
// "simulator" then matches the Simulation genre and the Polish "farmy" matches "farm"
const stem = (word) => word.slice(0, word.length >= 7 ? 6 : 4);

export function matchRequest(ranked, playerRequest) {
  const request = playerRequest.toLocaleLowerCase();
  const terms = new Set((request.match(/[\p{L}\p{N}]{4,}/gu) || []).filter((word) => !IGNORED_WORDS.has(word)));
  const requestedGenres = new Set(
    GENRE_HINTS.filter((hint) => hint.terms.some((term) => request.includes(term))).flatMap((hint) => hint.genres),
  );

  return ranked
    .map((item) => {
      const searchable = `${item.game.title} ${item.game.genre.join(' ')} ${item.game.description}`.toLocaleLowerCase();
      const requestGenreMatches = item.game.genre.filter((genre) => requestedGenres.has(genre));
      const requestTermMatches = [...terms].filter((word) => searchable.includes(stem(word))).length;
      return {
        ...item,
        requestMatchCount: requestTermMatches + requestGenreMatches.length * 2,
        requestTermMatches,
        requestGenreMatches,
      };
    })
    .filter((item) => item.requestMatchCount > 0)
    .sort((a, b) => b.requestMatchCount - a.requestMatchCount || b.score - a.score);
}
