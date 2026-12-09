import { Link } from "react-router-dom";
import { ThumbsUp } from "lucide-react";
import type { Game } from "../../types";

export function SimilarGames({ game, similar }: { game: Game; similar: Game[] }) {
  return (
    <aside>
      <div className="panel-title">
        <ThumbsUp size={17} />
        <h2>Similar games</h2>
      </div>
      <div className="similar-list">
        {similar.map((g) => (
          <Link key={g.id} to={`/games/${g.id}`}>
            <img src={g.image} alt="" />
            <span>
              <b>{g.title}</b>
              <small>{g.year ? `${g.genre[0]} · ${g.year}` : g.genre[0]}</small>
            </span>
            <strong>{g.rating.toFixed(1)}</strong>
          </Link>
        ))}
      </div>
      <div className="notice recommendation-note">
        Recommended because it shares the{" "}
        <b>{game.genre.join(" and ")}</b> genres with your discovery path.
      </div>
    </aside>
  );
}
