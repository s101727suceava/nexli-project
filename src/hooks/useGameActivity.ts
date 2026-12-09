import { useEffect, useState } from "react";
import { api } from "../services/api";
import { auth } from "../services/storage";
import type { Game } from "../types";

// Similar games come from the server, the genre filter is used when the API is not available
export function useSimilarGames(game: Game, games: Game[]) {
  const fallback = games
    .filter((g) => g.id !== game.id && g.genre.some((x) => game.genre.includes(x)))
    .slice(0, 4);
  const [similar, setSimilar] = useState(fallback);
  useEffect(() => {
    let active = true;
    setSimilar(fallback);
    api.request<{ similar: { game: Game }[] }>(`/games/${encodeURIComponent(game.id)}/similar`)
      .then((result) => { if (active && result.similar.length) setSimilar(result.similar.map((item) => item.game)); })
      .catch(() => undefined);
    return () => { active = false; };
  }, [game.id]);
  return similar;
}

// A signed-in user's visit to a game page is saved together with the time spent on it
export function useViewTracking(gameId: string) {
  useEffect(() => {
    if (!auth.get()) return;
    const openedAt = Date.now();
    return () => {
      const duration = Math.round((Date.now() - openedAt) / 1000);
      api.request("/user/activity", {
        method: "POST",
        body: JSON.stringify({ gameId, actionType: "view", duration }),
      }).catch(() => undefined);
    };
  }, [gameId]);
}
