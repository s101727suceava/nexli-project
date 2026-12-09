import { config } from '../config.mjs';
import { collectCandidates, describeCandidate } from './ai/candidates.mjs';
import { applyModelRanking } from './ai/model-ranking.mjs';
import { askOllama } from './ai/ollama-client.mjs';
import { matchRequest } from './ai/request-matching.mjs';

export async function rankWithLanguageModel({
  ranked, top, playerRequest, profile, gameById, reviewStats, similarPlayers, signalData,
}) {
  if (!config.ollamaEnabled) return null;
  const requestMatches = playerRequest ? matchRequest(ranked, playerRequest) : [];
  const candidates = collectCandidates({ top, ranked, requestMatches });

  const userMessage = {
    playerRequest: playerRequest || 'No extra request. Recommend based on saved preferences and community signals.',
    preferences: {
      genres: [...profile.genres],
      platforms: [...profile.platforms],
      minimumRating: profile.preferences.minRating,
    },
    favoriteGames: [...profile.favorites].map((id) => gameById.get(id)?.title).filter(Boolean),
    similarPlayers,
    candidates: candidates.map((item) => describeCandidate(item, { reviewStats, similarPlayers })),
  };

  try {
    const modelItems = await askOllama(userMessage);
    return {
      items: applyModelRanking(modelItems, candidates, playerRequest, signalData),
      engine: `ollama:${config.ollamaModel}`,
    };
  } catch (error) {
    // Keep the algorithmic ranking when the local model is missing or busy
    const message = error instanceof Error ? error.message : String(error);
    console.warn(`Ollama recommendation request failed (${config.ollamaModel}):`, message);
    return null;
  }
}
