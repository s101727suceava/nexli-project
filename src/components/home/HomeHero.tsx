import { Link } from "react-router-dom";
import { ArrowRight, Heart, Star } from "lucide-react";
import type { Game } from "../../types";

type Props = {
  hero: Game;
  isFavorite: boolean;
  onToggle: () => void;
};

export function HomeHero({ hero, isFavorite, onToggle }: Props) {
  const heroBackground = hero.image.replace(/\/library_600x900\.jpg$/, "/library_hero.jpg");
  return (
    <section
      className="hero"
      style={{
        backgroundImage: `linear-gradient(90deg,rgba(15,14,23,.98) 2%,rgba(15,14,23,.8) 45%,rgba(15,14,23,.1) 100%),linear-gradient(0deg,#11111a,transparent 40%),url(${heroBackground})`,
      }}
    >
      <div className="hero-content">
        <div className="eyebrow pill">
          <span className="live-dot" /> FEATURED THIS WEEK
        </div>
        <h1>
          Find your
          <br />
          <span>next world.</span>
        </h1>
        <p>
          Thoughtful picks, player favorites, and the games you didn’t know
          you were looking for.
        </p>
        <div className="hero-game">
          <strong>{hero.title}</strong>
          <span>
            <Star size={15} fill="currentColor" /> {hero.rating} <i />{" "}
            {hero.genre.join(" · ")} <i /> {hero.year || "Year n/a"}
          </span>
        </div>
        <div className="hero-actions">
          <Link className="button primary" to={`/games/${hero.id}`}>
            View featured game <ArrowRight size={17} />
          </Link>
          <button className={`button ghost ${isFavorite ? "selected" : ""}`} onClick={onToggle}>
            <Heart size={17} fill={isFavorite ? "currentColor" : "none"} />
            {isFavorite ? "In favorites" : "Add to favorites"}
          </button>
        </div>
      </div>
      <div className="hero-index">
        <span>01</span> / 04 <div />
      </div>
    </section>
  );
}
