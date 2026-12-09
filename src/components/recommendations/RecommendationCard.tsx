import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import type { RecommendationResult } from "../../types";

type Props = {
  result: RecommendationResult;
  isFavorite: boolean;
  onToggle: () => void;
};

export function RecommendationCard({ result: r, isFavorite, onToggle }: Props) {
  return (
    <article className="rec-card">
      <img src={r.game.image} alt="" />
      <div className="rec-info">
        <div className="eyebrow">{r.game.genre.join(" · ")}</div>
        <Link to={`/games/${r.game.id}`} className="game-title">{r.game.title}</Link>
        <p>{r.reasons.join(" · ")}</p>
      </div>
      <div className="match"><strong>{r.score}</strong><span>MATCH</span></div>
      <button className={`heart ${isFavorite ? "liked" : ""}`} aria-label="Add to favorites" onClick={onToggle}>
        <Heart size={18} fill={isFavorite ? "currentColor" : "none"} />
      </button>
    </article>
  );
}
