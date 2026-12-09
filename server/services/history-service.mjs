import { HttpError } from '../lib/http.mjs';
import { findGameById } from '../repositories/game-repository.mjs';
import { findRecentlyViewed, saveActivity } from '../repositories/activity-repository.mjs';
import { findRecentRecommendations, saveRecommendationList } from '../repositories/recommendation-repository.mjs';

const ACTIONS = new Set(['view']);
const MAX_DURATION = 6 * 60 * 60;

// Every generated list is kept as the user's recommendation history
export function saveRecommendationHistory(userId, response) {
  saveRecommendationList(userId, 'algorithm', response.algorithmRecommendations);
  saveRecommendationList(userId, 'ai', response.aiRecommendations);
}

export function recordActivity(user, { gameId, actionType = 'view', duration = 0 }) {
  if (!ACTIONS.has(actionType)) throw new HttpError(400, 'Unknown activity type.');
  if (typeof gameId !== 'string' || !findGameById(gameId)) throw new HttpError(404, 'Game not found');
  const seconds = Math.min(MAX_DURATION, Math.max(0, Math.round(Number(duration) || 0)));
  saveActivity(user.id, gameId, actionType, seconds);
  return { ok: true };
}

export const getHistory = (user) => ({
  recommendations: findRecentRecommendations(user.id, 12),
  recentlyViewed: findRecentlyViewed(user.id, 6),
});
