import { findReviewsForGame } from '../../repositories/review-repository.mjs';

const MAX_CANDIDATES = 36;
const MAX_REQUEST_MATCHES = 14;
const REQUEST_REASON = 'Matches themes in your request based on catalogue details';

// The AI assistant does not offer games about producing or selling drugs
const RESTRICTED_CONTENT = /\b(drugs?|narcotics?)\b/i;

// Candidates for the model: the algorithm's top list, games matching the request,
// recent releases and the best-rated games (up to 36 in total)
export function collectCandidates({ top, ranked, requestMatches }) {
  const candidates = new Map();
  const add = (item) => {
    const existing = candidates.get(item.game.id);
    if (!existing) {
      if (candidates.size >= MAX_CANDIDATES) return;
      candidates.set(item.game.id, { requestMatchCount: 0, requestTermMatches: 0, requestGenreMatches: [], ...item });
      return;
    }
    candidates.set(item.game.id, {
      ...existing,
      ...item,
      requestMatchCount: Math.max(existing.requestMatchCount, item.requestMatchCount || 0),
      requestTermMatches: Math.max(existing.requestTermMatches, item.requestTermMatches || 0),
      requestGenreMatches: [...new Set([...existing.requestGenreMatches, ...(item.requestGenreMatches || [])])],
    });
  };

  top.forEach(add);
  requestMatches.slice(0, MAX_REQUEST_MATCHES).forEach(add);
  ranked.filter((item) => item.game.year >= new Date().getFullYear() - 4).slice(0, 7).forEach(add);
  ranked.filter((item) => item.game.rating >= 9.2).slice(0, 7).forEach(add);

  return [...candidates.values()].filter((item) => !RESTRICTED_CONTENT.test(item.game.description));
}

export const reasonsFor = (item) => [...item.reasons, ...(item.requestMatchCount ? [REQUEST_REASON] : [])];

export function describeCandidate(item, { reviewStats, similarPlayers }) {
  const stats = reviewStats.get(item.game.id);
  return {
    id: item.game.id,
    title: item.game.title,
    description: item.game.description.slice(0, 220),
    genres: item.game.genre,
    requestGenreMatches: item.requestGenreMatches,
    requestMatchCount: item.requestMatchCount,
    platforms: item.game.platforms,
    playerRatingOutOf10: item.game.rating,
    releaseYear: item.game.year || null,
    similarPlayersSignal: Number((item.collaborativeFit * similarPlayers).toFixed(1)),
    nexliReviewAverageOutOf5: stats?.average ? Number(stats.average.toFixed(1)) : null,
    nexliReviewCount: stats?.count || 0,
    recentReviewExcerpts: findReviewsForGame(item.game.id)
      .slice(0, 2)
      .map((review) => ({ ratingOutOf5: review.rating, text: review.text.slice(0, 120) })),
    availableReasons: reasonsFor(item),
  };
}
