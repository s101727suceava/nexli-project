import type { RecommendationResponse } from "../../types";

export type StatusInput = {
  signedIn: boolean;
  busy: boolean;
  error: string;
  mode: "ai" | "algorithm";
  community: RecommendationResponse | null;
};

// Text above the results that explains where the list comes from
export function statusText({ signedIn, busy, error, mode, community }: StatusInput) {
  if (!signedIn) return "Sign in to get recommendations informed by other players with similar tastes.";
  if (busy) return "Finding games that fit your taste…";
  if (error) return error;
  if (mode === "algorithm") {
    return "Algorithm mode ranks games using your favorites, genres, similar players, ratings, reviews, popularity, and available release years. It does not ask the AI model to rank the list.";
  }
  if (community?.engine.startsWith("ollama:")) {
    return `Local AI (${community.engine.slice(7)}) ranks the games using your request, favorites, opted-in players' shared tastes, catalogue ratings, known release years, and player-review summaries.`;
  }
  if (community) return "Ollama is offline, so AI mode is unavailable right now. Use Algorithm recommendations for Nexli's built-in ranking.";
  return "Popular, highly rated games are shown while Nexli learns your preferences.";
}

// Text inside the AI banner
export function bannerText(signedIn: boolean, busy: boolean, engine: string | null) {
  if (engine) {
    return `Ranked by ${engine} running locally on this computer. Uses your taste, shared community favorites, ratings, reviews, and release years available in the catalogue.`;
  }
  if (!signedIn) return "Sign in to get personalized AI-ranked picks and community taste signals.";
  if (busy) return "Connecting to the local AI model…";
  return "Local AI is offline. Nexli is showing picks from its built-in recommendation algorithm.";
}
