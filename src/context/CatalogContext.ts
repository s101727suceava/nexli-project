import { createContext, useContext } from "react";
import { games, genres, platforms } from "../data/games";
import type { Game } from "../types";

export type Catalog = { games: Game[]; genres: string[]; platforms: string[] };

export const CatalogContext = createContext<Catalog>({ games, genres, platforms });

export function useCatalog() {
  return useContext(CatalogContext);
}
