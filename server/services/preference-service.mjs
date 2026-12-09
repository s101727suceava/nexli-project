import { normalizeStringList } from '../lib/validation.mjs';
import { findPreferences, savePreferences } from '../repositories/preference-repository.mjs';

export const getUserPreferences = (userId) => findPreferences(userId);

export function saveUserPreferences(userId, preferences = {}) {
  savePreferences(userId, {
    genres: normalizeStringList(preferences.genres, 80),
    platforms: normalizeStringList(preferences.platforms, 30),
    minRating: Math.min(9.5, Math.max(0, Number(preferences.minRating) || 0)),
    shareForRecommendations: preferences.shareForRecommendations === true,
  });
  return findPreferences(userId);
}
