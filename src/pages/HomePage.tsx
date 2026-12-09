import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { HomeHero } from "../components/home/HomeHero";
import { Section } from "../components/Section";
import { useCatalog } from "../context/CatalogContext";
import type { RenderGameCard } from "../types";

type Props = {
  card: RenderGameCard;
  fav: string[];
  toggle: (id: string) => void;
};

export function HomePage({ card, fav, toggle }: Props) {
  const { games } = useCatalog();
  const hero = games[0];
  const byPopularity = [...games].sort((a, b) => b.popularity - a.popularity).slice(0, 6);
  const byRating = [...games].sort((a, b) => b.rating - a.rating).slice(0, 6);
  const byYear = [...games].sort((a, b) => b.year - a.year).slice(0, 6);
  return (
    <>
      <HomeHero hero={hero} isFavorite={fav.includes(hero.id)} onToggle={() => toggle(hero.id)} />
      <div className="page-wrap">
        <Section
          title="Picked for you"
          sub="A few places to start your next adventure."
          items={games.slice(1, 7)}
          card={card}
          to="/recommendations"
        />
        <Section title="Trending now" sub="What players are talking about." items={byPopularity} card={card} to="/trending" />
        <section className="cta">
          <div className="cta-icon">✦</div>
          <div>
            <div className="eyebrow">A BETTER WAY TO DISCOVER</div>
            <h2>Your taste, your next favorite.</h2>
            <p>
              Choose what you love. Get clear, explainable picks that feel like
              you.
            </p>
          </div>
          <Link className="button primary" to="/recommendations">
            Personalize your picks <ArrowRight size={16} />
          </Link>
        </section>
        <Section title="Top rated" sub="Standouts worth your time." items={byRating} card={card} to="/games" />
        <Section title="Recently added" sub="Fresh finds in the Nexli library." items={byYear} card={card} to="/games" />
      </div>
    </>
  );
}
