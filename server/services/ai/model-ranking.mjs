import { reasonsFor } from './candidates.mjs';

const MAX_AI_RESULTS = 8;
const SELECTED_REASON = 'Selected using your request';

const clampMatch = (value) => Math.max(0, Math.min(99, Math.round(value)));

// Turns the model answer into the final list: only known candidates, scores checked
// against the catalogue data, sorted from the best match
export function applyModelRanking(modelItems, candidates, playerRequest, signalData) {
  const allowed = new Map(candidates.map((item) => [item.game.id, {
    game: item.game,
    score: item.score,
    requestMatchCount: item.requestMatchCount,
    requestTermMatches: item.requestTermMatches,
    reasons: reasonsFor(item),
    signalData: signalData(item),
  }]));

  const bestMatchCount = Math.max(0, ...candidates.map((item) => item.requestMatchCount));
  const bestTermMatches = Math.max(0, ...candidates.map((item) => item.requestTermMatches));

  // A game that covers fewer words of the request than the best candidate gets
  // 40-90% of the model's value, so the model cannot rate a genre-only match too high
  const checkAgainstCatalogue = (item, value) => {
    if (!playerRequest || bestTermMatches === 0) return value;
    const coverage = item.requestTermMatches / bestTermMatches;
    return coverage < 1 ? clampMatch((value * (40 + 50 * coverage)) / 100) : value;
  };
  // Used when the model did not return a match value
  const keywordMatch = (item) =>
    playerRequest && bestMatchCount > 0 ? clampMatch((99 * item.requestMatchCount) / bestMatchCount) : item.score;

  const results = [];
  const seen = new Set();
  for (const modelItem of modelItems) {
    const candidate = allowed.get(modelItem?.id);
    if (!candidate || seen.has(modelItem.id)) continue;
    seen.add(modelItem.id);

    const reasonIndex = Number(modelItem.reasonIndex);
    const reason = Number.isInteger(reasonIndex) ? candidate.reasons[reasonIndex] : undefined;
    const modelMatch = Number(modelItem.match);
    const value = Number.isFinite(modelMatch) ? clampMatch(modelMatch) : keywordMatch(candidate);
    results.push({
      ...candidate,
      score: checkAgainstCatalogue(candidate, value),
      reasons: [...(reason ? [reason] : candidate.reasons), ...(playerRequest ? [SELECTED_REASON] : [])],
    });
  }

  // If the model skipped the game that matches the request best, it is added anyway
  if (playerRequest) {
    const best = candidates
      .filter((item) => item.requestMatchCount > 0)
      .sort((a, b) => b.requestMatchCount - a.requestMatchCount || b.score - a.score)[0];
    if (best && !seen.has(best.game.id)) {
      const candidate = allowed.get(best.game.id);
      results.unshift({ ...candidate, score: keywordMatch(candidate), reasons: [candidate.reasons[0], SELECTED_REASON] });
    }
  }

  results.sort((a, b) => b.score - a.score || b.requestMatchCount - a.requestMatchCount);

  // With a strong match the best game is shown as 99 and the others are scaled in proportion
  if (playerRequest && results[0]?.score >= 90) {
    const factor = 99 / results[0].score;
    for (const item of results) item.score = clampMatch(item.score * factor);
  }
  return results.slice(0, MAX_AI_RESULTS);
}
