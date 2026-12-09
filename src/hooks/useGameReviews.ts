import { useEffect, useState } from "react";
import { api } from "../services/api";
import { auth, reviews } from "../services/storage";
import type { Game, Review } from "../types";

// Reviews of one game: from the server for signed-in users, from the browser for guests
export function useGameReviews(game: Game) {
  const signedInUser = auth.get();
  const [all, setAll] = useState(reviews.forGame(game.id));
  const url = `/games/${encodeURIComponent(game.id)}/reviews`;

  useEffect(() => {
    if (!signedInUser) {
      setAll(reviews.forGame(game.id));
      return;
    }
    let active = true;
    api.request<{ reviews: Review[] }>(url)
      .then((result) => { if (active) setAll(result.reviews); })
      .catch(() => { if (active) setAll(reviews.forGame(game.id)); });
    return () => { active = false; };
  }, [game.id, signedInUser?.email]);

  // Returns the message shown under the form, or throws when publishing failed
  const publish = async (rating: number, text: string) => {
    if (!signedInUser) {
      reviews.add({
        id: crypto.randomUUID(),
        gameId: game.id,
        username: auth.get()?.name ?? "Player",
        date: new Date().toISOString(),
        rating,
        text,
      });
      setAll(reviews.forGame(game.id));
      return "Sign in to share this review with the Nexli community and recommendations.";
    }
    const result = await api.request<{ reviews: Review[] }>(url, {
      method: "POST",
      body: JSON.stringify({ rating, text }),
    });
    setAll(result.reviews);
    return "Your review is published and can help improve recommendations.";
  };

  const average = all.length
    ? (all.reduce((a, b) => a + b.rating, 0) / all.length).toFixed(1)
    : game.rating.toFixed(1);

  return { all, average, publish };
}
