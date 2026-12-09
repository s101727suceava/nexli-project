import { Link } from "react-router-dom";
import { ExternalLink, Heart, Star } from "lucide-react";
import type { Game } from "../types";
export function GameCard({
  game,
  favorite,
  onToggle,
}: {
  game: Game;
  favorite: boolean;
  onToggle: () => void;
}) {
  const steamSearch = `https://store.steampowered.com/search/?term=${encodeURIComponent(game.title)}`;
  return (
    <article className="game-card">
      <Link to={`/games/${game.id}`} className="cover-wrap">
        <img
          src={game.image}
          alt={`${game.title} cover art`}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src =
              "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=600&q=80";
          }}
        />
        <span className="rating">
          <Star size={14} fill="currentColor" />
          {game.rating.toFixed(1)}
        </span>
      </Link>
      <button
        className={`heart ${favorite ? "liked" : ""}`}
        aria-label={favorite ? "Remove from favorites" : "Add to favorites"}
        onClick={onToggle}
      >
        <Heart size={18} fill={favorite ? "currentColor" : "none"} />
      </button>
      <div className="game-meta">
        <div className="eyebrow">{game.genre.slice(0, 2).join(" · ")}</div>
        <Link to={`/games/${game.id}`} className="game-title">
          {game.title}
        </Link>
        <div className="muted">
          {game.year || "Year n/a"} <span>·</span> {game.platforms.slice(0, 2).join(", ")}
        </div>
        <a
          className="steam-link"
          href={steamSearch}
          target="_blank"
          rel="noreferrer"
        >
          <ExternalLink size={13} /> Find on Steam
        </a>
      </div>
    </article>
  );
}
