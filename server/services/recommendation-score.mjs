export function calculateRecommendationScore({
  collaborativeFit = 0,
  contentFit = 0,
  qualityFit = 0,
  popularityFit = 0,
  recencyFit = 0,
  hasPersonalData = false,
}) {
  const rawScore = collaborativeFit > 0
    ? collaborativeFit * 0.40 + contentFit * 0.27 + qualityFit * 0.15 + popularityFit * 0.08 + recencyFit * 0.10
    : hasPersonalData
      ? contentFit * 0.50 + qualityFit * 0.26 + popularityFit * 0.14 + recencyFit * 0.10
      : qualityFit * 0.55 + popularityFit * 0.35 + recencyFit * 0.10;

  return Math.max(0, Math.min(99, Math.round(rawScore * 99)));
}

export const jaccard = (a, b) => {
  if (!a.size || !b.size) return 0;
  let overlap = 0;
  for (const value of a) if (b.has(value)) overlap += 1;
  return overlap / (a.size + b.size - overlap);
};
