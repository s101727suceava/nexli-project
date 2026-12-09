import test from 'node:test';
import assert from 'node:assert/strict';
import { diversify, isRecentRelease, scoreGame } from '../services/recommendation/game-scoring.mjs';

// diversify only reads item.game.genre, so a ranked item needs nothing more
const rankedItem = (id, genre) => ({ game: { id, genre } });
const idsOf = (items) => items.map((item) => item.game.id);

test('diversify keeps at most three games with the same primary genre', () => {
  const ranked = [
    rankedItem('rpg-1', ['RPG']),
    rankedItem('rpg-2', ['RPG', 'Action']),
    rankedItem('rpg-3', ['RPG']),
    rankedItem('rpg-4', ['RPG']),
    rankedItem('puzzle-1', ['Puzzle']),
  ];
  assert.deepEqual(idsOf(diversify(ranked)), ['rpg-1', 'rpg-2', 'rpg-3', 'puzzle-1']);
});

test('diversify keeps the original ranking order', () => {
  const ranked = [rankedItem('b', ['Puzzle']), rankedItem('a', ['RPG']), rankedItem('c', ['Strategy'])];
  assert.deepEqual(idsOf(diversify(ranked)), ['b', 'a', 'c']);
});

test('diversify returns no more than twelve games', () => {
  const ranked = Array.from({ length: 20 }, (_, index) => rankedItem(`game-${index}`, [`Genre ${index}`]));
  assert.equal(diversify(ranked).length, 12);
});

test('games without a genre share the "Other" limit', () => {
  const ranked = Array.from({ length: 5 }, (_, index) => rankedItem(`untagged-${index}`, []));
  assert.equal(diversify(ranked).length, 3);
});

const thisYear = new Date().getFullYear();

const sampleGame = (overrides = {}) => ({
  id: 'sample',
  genre: ['RPG'],
  platforms: ['PC'],
  rating: 9,
  popularity: 80,
  year: null,
  ...overrides,
});

// A player who likes the given genres; no community data and no reviews
function scoreFor(game, likedGenres, reviewStats = new Map()) {
  return scoreGame(game, {
    profile: { genres: new Set(likedGenres), platforms: new Set() },
    support: new Map(),
    totalSimilarity: 0,
    reviewStats,
    hasPersonalData: true,
  });
}

test('a game from a favorite genre scores higher and says why', () => {
  const matching = scoreFor(sampleGame(), ['RPG']);
  const other = scoreFor(sampleGame(), ['Puzzle']);
  assert.ok(matching.score > other.score);
  assert.ok(matching.reasons.includes('Matches your favorite genre'));
});

test('a single Nexli review is shown but does not change the score', () => {
  const oneReview = new Map([['sample', { count: 1, average: 1 }]]);
  const withReview = scoreFor(sampleGame(), ['RPG'], oneReview);
  assert.equal(withReview.score, scoreFor(sampleGame(), ['RPG']).score);
  assert.ok(withReview.reasons.includes('Nexli player reviews average 1.0/5 (1 review)'));
});

test('a game with no special reason gets the general explanation', () => {
  const plainGame = sampleGame({ rating: 7 });
  assert.deepEqual(scoreFor(plainGame, ['Puzzle']).reasons, ['A popular, well-rated game to discover']);
});

test('only games from the last two years count as recent', () => {
  assert.equal(isRecentRelease({ year: thisYear }), true);
  assert.equal(isRecentRelease({ year: thisYear - 2 }), true);
  assert.equal(isRecentRelease({ year: thisYear - 3 }), false);
  assert.equal(isRecentRelease({ year: null }), false);
});
