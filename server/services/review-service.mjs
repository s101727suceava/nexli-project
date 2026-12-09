import { randomBytes } from 'node:crypto';
import { HttpError } from '../lib/http.mjs';
import { findGameById } from '../repositories/game-repository.mjs';
import { findReviewsForGame, saveReview } from '../repositories/review-repository.mjs';

function ensureGameExists(gameId) {
  if (!findGameById(gameId)) throw new HttpError(404, 'Game not found.');
}

export function getReviews(gameId) {
  ensureGameExists(gameId);
  return findReviewsForGame(gameId);
}

export function addReview(user, gameId, body) {
  ensureGameExists(gameId);
  const rating = Number(body.rating);
  const text = String(body.text || '').trim();

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) throw new HttpError(400, 'Choose a rating from 1 to 5.');
  if (text.length < 12 || text.length > 2000) {
    throw new HttpError(400, 'Review text must be between 12 and 2,000 characters.');
  }

  saveReview({ id: randomBytes(16).toString('hex'), userId: user.id, gameId, rating, text });
  return findReviewsForGame(gameId);
}
