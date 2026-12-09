import { useState } from "react";
import { useCatalog } from "../context/CatalogContext";
import type { RenderGameCard } from "../types";

export function TrendingPage({ card }: { card: RenderGameCard }) {
  const { games, genres } = useCatalog();
  const [g, setG] = useState(""),
    [s, setS] = useState("popular");
  const list = [...games]
    .filter((x) => !g || x.genre.includes(g))
    .sort((a, b) =>
      s === "rating" ? b.rating - a.rating : b.popularity - a.popularity,
    );
  return (
    <div className="page-wrap inner-page">
      <div className="page-heading">
        <div className="eyebrow">
          <span className="live-dot" /> PLAYER PULSE
        </div>
        <h1>Trending now</h1>
        <p>The games making waves across the Nexli community.</p>
      </div>
      <div className="compact-filters">
        <div className="chip-row">
          <button className={!g ? "chip active" : "chip"} onClick={() => setG("")}>
            All genres
          </button>
          {genres.map((x) => (
            <button key={x} className={g === x ? "chip active" : "chip"} onClick={() => setG(g === x ? "" : x)}>
              {x}
            </button>
          ))}
        </div>
        <select value={s} onChange={(e) => setS(e.target.value)}>
          <option value="popular">Popularity</option>
          <option value="rating">Rating</option>
        </select>
      </div>
      <div className="notice">
        <span>↗</span> Popularity indicators are editorial estimates.
      </div>
      <div className="game-grid">
        {list.map((g, i) => (
          <div className="ranked" key={g.id}>
            <span className="rank">{String(i + 1).padStart(2, "0")}</span>
            {card(g)}
            <span className="trend-score">↗ {g.popularity}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
