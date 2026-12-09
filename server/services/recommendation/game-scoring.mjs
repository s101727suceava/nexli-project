import { calculateRecommendationScore } from '../recommendation-score.mjs';

const MAX_RESULTS = 12;
const MAX_PER_GENRE = 3;

const currentYear = () => new Date().getFullYear();
const clamp01 = (value) => Math.max(0, Math.min(1, value));
export const isRecentRelease = (game) => Boolean(game.year && game.year >= currentYear() - 2);

function explain(game, { matchingGenres, platformFit, collaborativeFit, reviews }) {
  const reasons = [];
  if (collaborativeFit >= 0.08) reasons.push('Players with similar tastes saved this game');
  if (matchingGenres) reasons.push(`Matches your ${matchingGenres === 1 ? 'favorite genre' : 'favorite genres'}`);
  if (platformFit) reasons.push('Available on your selected platform');
  if (reviews) {
    const label = reviews.count === 1 ? 'review' : 'reviews';
    reasons.push(`Nexli player reviews average ${Number(reviews.average).toFixed(1)}/5 (${reviews.count} ${label})`);
  }
  if (isRecentRelease(game)) reasons.push(`Recent release (${game.year})`);
  if (game.rating >= 8.5) reasons.push(`Highly rated by players (${game.rating.toFixed(1)})`);
  if (!reasons.length) reasons.push('A popular, well-rated game to discover');
  return reasons;
}

export function scoreGame(game, { profile, support, totalSimilarity, reviewStats, hasPersonalData }) {
  const matchingGenres = game.genre.filter((genre) => profile.genres.has(genre)).length;
  const genreFit = profile.genres.size ? matchingGenres / profile.genres.size : 0;
  const platformFit = profile.platforms.size && game.platforms.some((p) => profile.platforms.has(p)) ? 1 : 0;
  const contentFit = profile.platforms.size ? genreFit * 0.7 + platformFit * 0.3 : genreFit;
  const collaborativeFit = totalSimilarity ? (support.get(game.id) || 0) / totalSimilarity : 0;

  // Nexli reviews are used only when there are at least two of them
  const reviews = reviewStats.get(game.id);
  const reviewFit = reviews && reviews.count >= 2 ? reviews.average / 5 : null;
  const qualityFit = clamp01(reviewFit === null ? game.rating / 10 : (game.rating / 10) * 0.7 + reviewFit * 0.3);
  const popularityFit = clamp01(game.popularity / 100);
  const recencyFit = game.year ? Math.max(0, 1 - (currentYear() - game.year) / 4) : 0;

  const score = calculateRecommendationScore({
    collaborativeFit,
    contentFit,
    qualityFit,
    popularityFit,
    recencyFit,
    hasPersonalData,
  });
  const reasons = explain(game, { matchingGenres, platformFit, collaborativeFit, reviews });
  return { game, score, reasons, collaborativeFit };
}

// At most three games with the same primary genre, twelve in total
export function diversify(ranked) {
  const result = [];
  const perGenre = new Map();
  for (const item of ranked) {
    const genre = item.game.genre[0] || 'Other';
    if ((perGenre.get(genre) || 0) >= MAX_PER_GENRE) continue;
    result.push(item);
    perGenre.set(genre, (perGenre.get(genre) || 0) + 1);
    if (result.length === MAX_RESULTS) break;
  }
  return result;
}
