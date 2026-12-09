import { Link, useParams } from "react-router-dom";
import { GameSummary } from "../components/game/GameSummary";
import { ReviewSection } from "../components/game/ReviewSection";
import { SimilarGames } from "../components/game/SimilarGames";
import { useCatalog } from "../context/CatalogContext";
import { useSimilarGames, useViewTracking } from "../hooks/useGameActivity";
import { useGameReviews } from "../hooks/useGameReviews";
import type { Game } from "../types";

type Props = {
  fav: string[];
  toggle: (id: string) => void;
};

export function GameDetailsPage({ fav, toggle }: Props) {
  const { games } = useCatalog();
  const { id = "" } = useParams();
  const game = games.find((g) => g.id === id);
  if (!game)
    return (
      <div className="empty">
        <h1>Game not found</h1>
        <Link to="/games">Browse games</Link>
      </div>
    );
  return <GameDetail key={game.id} game={game} fav={fav} toggle={toggle} />;
}

function GameDetail({ game, fav, toggle }: Props & { game: Game }) {
  const { games } = useCatalog();
  const { all, average, publish } = useGameReviews(game);
  const similar = useSimilarGames(game, games);
  useViewTracking(game.id);
  return (
    <>
      <section
        className="detail-hero"
        style={{
          backgroundImage: `linear-gradient(0deg,#11111a 1%,rgba(17,17,26,.7) 45%,rgba(17,17,26,.2)),url(${game.image.replace("cover_big", "1080p")})`,
        }}
      />
      <div className="page-wrap detail-body">
        <Link to="/games" className="back-link">
          ← Back to games
        </Link>
        <GameSummary game={game} average={average} isFavorite={fav.includes(game.id)} onToggle={() => toggle(game.id)} />
        <div className="detail-columns">
          <ReviewSection reviews={all} onPublish={publish} />
          <SimilarGames game={game} similar={similar} />
        </div>
      </div>
    </>
  );
}
