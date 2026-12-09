import { Link } from "react-router-dom";
import { ArrowRight, Star } from "lucide-react";
import { ReviewItem } from "../components/ReviewItem";
import { useCatalog } from "../context/CatalogContext";
import { reviews } from "../services/storage";

export function ReviewsPage() {
  const { games } = useCatalog();
  const list = reviews.all();
  return (
    <div className="page-wrap inner-page">
      <div className="page-heading">
        <div className="eyebrow">PLAYER VOICES</div>
        <h1>Reviews</h1>
        <p>Recent community reviews from across the library.</p>
      </div>
      <div className="review-feed">
        {list.length ? (
          list.map((r) => (
            <div key={r.id} className="feed-review">
              <ReviewItem review={r} />
              <Link to={`/games/${r.gameId}`}>
                {games.find((g) => g.id === r.gameId)?.title ?? "View game"}{" "}
                <ArrowRight size={14} />
              </Link>
            </div>
          ))
        ) : (
          <div className="empty">
            <div className="empty-icon">
              <Star />
            </div>
            <h2>No reviews yet</h2>
            <p>Visit a game page and share your perspective.</p>
            <Link to="/games" className="button primary">
              Find a game
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
