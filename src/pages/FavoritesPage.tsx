import { useState } from "react";
import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import { SteamImport } from "../components/favorites/SteamImport";
import { useCatalog } from "../context/CatalogContext";
import { favorites } from "../services/storage";
import { compareGames } from "../utils/sortGames";
import type { RenderGameCard } from "../types";

type Props = {
  card: RenderGameCard;
  onImportFavorites: (ids: string[]) => void;
};

export function FavoritesPage({ card, onImportFavorites }: Props) {
  const { games } = useCatalog();
  const [order, setOrder] = useState("rating");
  const ids = favorites.all();
  const list = games.filter((g) => ids.includes(g.id)).sort(compareGames(order));
  return (
    <div className="page-wrap inner-page">
      <div className="page-heading">
        <div className="eyebrow">YOUR COLLECTION</div>
        <h1>Saved favorites</h1>
        <p>Your shortlist of worlds to explore.</p>
      </div>
      <SteamImport onImport={onImportFavorites} />
      <div className="results-line">
        <span>
          <b>{list.length}</b> saved games
        </span>
        <label>
          Sort by{" "}
          <select value={order} onChange={(e) => setOrder(e.target.value)}>
            <option value="rating">Rating</option>
            <option value="title">Title</option>
            <option value="date">Release date</option>
          </select>
        </label>
      </div>
      {list.length ? (
        <div className="game-grid">{list.map(card)}</div>
      ) : (
        <div className="empty">
          <div className="empty-icon">
            <Heart />
          </div>
          <h2>Your favorites live here</h2>
          <p>Save games as you browse and they’ll be waiting for you here.</p>
          <Link to="/games" className="button primary">
            Explore the library
          </Link>
        </div>
      )}
    </div>
  );
}
