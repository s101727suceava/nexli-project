import { findFavoriteIds } from '../../repositories/favorite-repository.mjs';
import { findPreferences } from '../../repositories/preference-repository.mjs';
import { findOtherUserIds } from '../../repositories/user-repository.mjs';
import { jaccard } from '../recommendation-score.mjs';

const MAX_SIMILAR_PLAYERS = 20;

// The user's interests: chosen genres plus the genres of favourite games
export function buildProfile(userId, gameById) {
  const favorites = new Set(findFavoriteIds(userId));
  const preferences = findPreferences(userId);
  const genres = new Set(preferences.genres);
  for (const id of favorites) {
    for (const genre of gameById.get(id)?.genre || []) genres.add(genre);
  }
  return { favorites, preferences, genres, platforms: new Set(preferences.platforms) };
}

// Only players who agreed to share their favourites take part in the comparison
export function findSimilarPlayers(userId, profile, gameById) {
  const players = [];
  for (const otherId of findOtherUserIds(userId)) {
    const other = buildProfile(otherId, gameById);
    if (!other.preferences.shareForRecommendations) continue;

    const favoriteSimilarity = jaccard(profile.favorites, other.favorites);
    const genreSimilarity = jaccard(profile.genres, other.genres);
    const similarity = profile.favorites.size
      ? favoriteSimilarity * 0.8 + genreSimilarity * 0.2
      : genreSimilarity;
    if (similarity > 0) players.push({ similarity, favoriteIds: other.favorites });
  }
  players.sort((a, b) => b.similarity - a.similarity);
  return players.slice(0, MAX_SIMILAR_PLAYERS);
}

// For every game: the summed similarity of players who saved it
export function countCommunitySupport(players, ownFavorites) {
  const support = new Map();
  for (const player of players) {
    for (const gameId of player.favoriteIds) {
      if (ownFavorites.has(gameId)) continue;
      support.set(gameId, (support.get(gameId) || 0) + player.similarity);
    }
  }
  const totalSimilarity = players.reduce((sum, player) => sum + player.similarity, 0);
  return { support, totalSimilarity };
}
