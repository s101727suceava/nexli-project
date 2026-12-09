import test from 'node:test';
import assert from 'node:assert/strict';
import { diversify } from '../services/recommendation/game-scoring.mjs';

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
