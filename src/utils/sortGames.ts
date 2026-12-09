import type { Game } from "../types";

// Sorting used on the catalogue page, popularity is the default
export function compareGames(sort: string) {
  return (a: Game, b: Game) => {
    if (sort === "rating") return b.rating - a.rating;
    if (sort === "title") return a.title.localeCompare(b.title);
    if (sort === "date") return b.year - a.year;
    return b.popularity - a.popularity;
  };
}
