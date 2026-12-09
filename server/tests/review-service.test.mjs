import { addSampleGames } from './memory-db.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { findUserByToken, register } from '../services/auth-service.mjs';
import { addReview } from '../services/review-service.mjs';

addSampleGames();
const user = findUserByToken(register({ email: 'critic@example.com', name: 'Critic', password: 'review-password' }).token);

test('a review needs a rating from 1 to 5 and at least 12 characters', () => {
  assert.throws(() => addReview(user, 'hades', { rating: 0, text: 'A very good game indeed' }), { status: 400 });
  assert.throws(() => addReview(user, 'hades', { rating: 6, text: 'A very good game indeed' }), { status: 400 });
  assert.throws(() => addReview(user, 'hades', { rating: 5, text: 'Too short' }), { status: 400 });
});

test('a review of a game that is not in the catalogue returns 404', () => {
  assert.throws(() => addReview(user, 'missing-game', { rating: 5, text: 'This game does not exist' }), { status: 404 });
});

test('a second review of the same game replaces the first one', () => {
  addReview(user, 'hades', { rating: 3, text: 'Good, but quite difficult at first' });
  const reviews = addReview(user, 'hades', { rating: 5, text: 'After a few hours it is excellent' });
  assert.equal(reviews.length, 1);
  assert.equal(reviews[0].rating, 5);
});
