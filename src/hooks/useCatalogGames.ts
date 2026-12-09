import { useEffect, useState } from "react";
import { games as sampleGames } from "../data/games";
import { api } from "../services/api";
import type { Catalog } from "../context/CatalogContext";
import type { Game } from "../types";

export function useCatalogGames(): Catalog {
  const [catalogGames, setCatalogGames] = useState(sampleGames);
  useEffect(() => {
    let current = true;
    api.request<{ games: Game[] }>("/games").then((result) => {
      if (current && result.games?.length >= 200) setCatalogGames(result.games);
    }).catch((error) => console.error("Could not load the game database:", error));
    return () => { current = false; };
  }, []);
  return {
    games: catalogGames,
    genres: [...new Set(catalogGames.flatMap((game) => game.genre))].sort(),
    platforms: [...new Set(catalogGames.flatMap((game) => game.platforms))].sort(),
  };
}
