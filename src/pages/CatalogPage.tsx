import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { CatalogFilters, type Filters } from "../components/catalog/CatalogFilters";
import { useCatalog } from "../context/CatalogContext";
import { compareGames } from "../utils/sortGames";
import type { RenderGameCard } from "../types";

const emptyFilters: Filters = { q: "", genre: "", platform: "", rating: 0, sort: "popular" };

export function CatalogPage({ card }: { card: RenderGameCard }) {
  const { games, genres, platforms } = useCatalog();
  const [filters, setFilters] = useState(emptyFilters);
  const { q, genre, platform, rating, sort } = filters;

  const shown = useMemo(
    () =>
      games
        .filter(
          (g) =>
            g.title.toLowerCase().includes(q.toLowerCase()) &&
            (!genre || g.genre.includes(genre)) &&
            (!platform || g.platforms.includes(platform)) &&
            g.rating >= rating,
        )
        .sort(compareGames(sort)),
    [games, q, genre, platform, rating, sort],
  );
  const clear = () => setFilters(emptyFilters);

  return (
    <div className="page-wrap inner-page">
      <div className="page-heading">
        <div className="eyebrow">THE GAME LIBRARY</div>
        <h1>Discover games</h1>
        <p>Find something worth getting lost in.</p>
      </div>
      <CatalogFilters
        filters={filters}
        genres={genres}
        platforms={platforms}
        onChange={(next) => setFilters({ ...filters, ...next })}
        onClear={clear}
      />
      <div className="results-line">
        <span>
          <b>{shown.length}</b> games found
        </span>
        <span></span>
      </div>
      {shown.length ? (
        <div className="game-grid">{shown.map(card)}</div>
      ) : (
        <div className="empty">
          <div className="empty-icon">
            <Search />
          </div>
          <h2>No games found</h2>
          <p>Try a different search or clear your filters.</p>
          <button className="button secondary" onClick={clear}>
            Clear all filters
          </button>
        </div>
      )}
    </div>
  );
}
