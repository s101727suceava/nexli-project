import type { Game, RecommendationResult, UserPreferences } from "../types";
export function recommend(
  games: Game[],
  p: UserPreferences,
  excluded: string[] = [],
): RecommendationResult[] {
  return games
    .filter((g) => !excluded.includes(g.id))
    .map((game) => {
      const reasons: string[] = [];
      let score = 42;
      if (p.genres.length) {
        const n = game.genre.filter((x) => p.genres.includes(x)).length;
        if (n)
          reasons.push(
            `Matches ${n} preferred ${n === 1 ? "genre" : "genres"}`,
          );
        score += n * 16;
      }
      if (p.platforms.length) {
        if (game.platforms.some((x) => p.platforms.includes(x))) {
          reasons.push("Available on your platform");
          score += 14;
        } else score -= 15;
      }
      if (game.rating >= Math.max(8, p.minRating)) {
        reasons.push(`Rated ${game.rating.toFixed(1)} by players`);
        score += Math.round((game.rating - 7) * 6);
      } else if (p.minRating) score -= 12;
      return {
        game,
        score: Math.max(0, Math.min(99, score)),
        reasons: reasons.length ? reasons : ["Popular with Nexli players"],
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 12);
}
