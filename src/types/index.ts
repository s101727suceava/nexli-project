export interface Game {
  id: string;
  title: string;
  genre: string[];
  platforms: string[];
  rating: number;
  year: number;
  popularity: number;
  description: string;
  image: string;
}
export interface User {
  email: string;
  name: string;
  bio: string;
  avatar?: string;
  cover?: string;
}
export interface Review {
  id: string;
  gameId: string;
  username: string;
  date: string;
  rating: number;
  text: string;
}
export interface UserPreferences {
  genres: string[];
  platforms: string[];
  minRating: number;
  shareForRecommendations?: boolean;
}
export interface RecommendationResult {
  game: Game;
  score: number;
  reasons: string[];
  signalData?: { similarPlayersFavorited: number; reviewCount: number; recentRelease: boolean };
}
export interface RecommendationResponse {
  algorithmRecommendations: RecommendationResult[];
  aiRecommendations: RecommendationResult[];
  similarPlayers: number;
  mode: string;
  engine: string;
}

export type RenderGameCard = (game: Game) => React.ReactNode;
