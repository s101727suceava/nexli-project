import { findAllGames } from '../repositories/game-repository.mjs';
import { findReviewStats } from '../repositories/review-repository.mjs';
import { rankWithLanguageModel } from './ai-ranking-service.mjs';
import { saveRecommendationHistory } from './history-service.mjs';
import { diversify, isRecentRelease, scoreGame } from './recommendation/game-scoring.mjs';
import { buildProfile, countCommunitySupport, findSimilarPlayers } from './recommendation/player-profile.mjs';

export async function getRecommendations(user, playerRequest = '') {
  const games = findAllGames();
  const gameById = new Map(games.map((game) => [game.id, game]));
  const reviewStats = findReviewStats();

  const profile = buildProfile(user.id, gameById);
  const similarPlayers = findSimilarPlayers(user.id, profile, gameById);
  const { support, totalSimilarity } = countCommunitySupport(similarPlayers, profile.favorites);
  const hasPersonalData =
    profile.favorites.size > 0 || profile.preferences.genres.length > 0 || profile.preferences.platforms.length > 0;

  // Favourite games and games below the minimum rating are not recommended
  const context = { profile, support, totalSimilarity, reviewStats, hasPersonalData };
  const ranked = games
    .filter((game) => !profile.favorites.has(game.id) && game.rating >= profile.preferences.minRating)
    .map((game) => scoreGame(game, context))
    .sort((a, b) => b.score - a.score || b.game.rating - a.game.rating || b.game.popularity - a.game.popularity);

  const top = diversify(ranked);
  const signalData = (item) => ({
    similarPlayersFavorited: Number((item.collaborativeFit * similarPlayers.length).toFixed(1)),
    reviewCount: reviewStats.get(item.game.id)?.count || 0,
    recentRelease: isRecentRelease(item.game),
  });

  let mode = 'discovery';
  if (ranked.some((item) => item.collaborativeFit > 0)) mode = 'collaborative';
  else if (hasPersonalData) mode = 'content';

  const response = {
    algorithmRecommendations: top.map((item) => ({
      game: item.game,
      score: item.score,
      reasons: item.reasons,
      signalData: signalData(item),
    })),
    aiRecommendations: [],
    similarPlayers: similarPlayers.length,
    mode,
    engine: 'algorithm',
  };

  // If Ollama does not answer, the algorithmic list is still returned
  const aiResult = await rankWithLanguageModel({
    ranked,
    top,
    playerRequest,
    profile,
    gameById,
    reviewStats,
    similarPlayers: similarPlayers.length,
    signalData,
  });
  if (aiResult) {
    response.aiRecommendations = aiResult.items;
    response.engine = aiResult.engine;
  }
  saveRecommendationHistory(user.id, response);
  return response;
}
