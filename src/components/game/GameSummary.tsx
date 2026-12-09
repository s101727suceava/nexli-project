import { ExternalLink, Heart, Star } from "lucide-react";
import type { Game } from "../../types";

type Props = {
  game: Game;
  average: string;
  isFavorite: boolean;
  onToggle: () => void;
};

export function GameSummary({ game, average, isFavorite, onToggle }: Props) {
  return (
    <div className="detail-grid">
      <img className="detail-cover" src={game.image} alt={`${game.title} cover`} />
      <div className="detail-copy">
        <div className="eyebrow">{game.genre.join(" · ")}</div>
        <h1>{game.title}</h1>
        <p>{game.description}</p>
        <div className="detail-stats">
          <span>
            <Star fill="currentColor" />
            <b>{average}</b>
            <small>PLAYER RATING</small>
          </span>
          <span>
            <b>{game.year || "—"}</b>
            <small>RELEASE YEAR</small>
          </span>
          <span>
            <b>{game.platforms.length}</b>
            <small>PLATFORMS</small>
          </span>
        </div>
        <div className="platform-tags">
          {game.platforms.map((x) => (
            <span key={x}>{x}</span>
          ))}
        </div>
        <button className={`button ${isFavorite ? "secondary" : "primary"}`} onClick={onToggle}>
          <Heart size={17} fill={isFavorite ? "currentColor" : "none"} />
          {isFavorite ? "Remove from favorites" : "Add to favorites"}
        </button>
        <a
          className="button steam-cta"
          href={`https://store.steampowered.com/search/?term=${encodeURIComponent(game.title)}`}
          target="_blank"
          rel="noreferrer"
        >
          <ExternalLink size={16} />
          Find on Steam
        </a>
      </div>
    </div>
  );
}
