import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import type { Game, RenderGameCard } from "../types";

type Props = {
  title: string;
  sub?: string;
  items: Game[];
  card: RenderGameCard;
  to?: string;
};

export function Section({ title, sub, items, card, to }: Props) {
  return (
    <section className="section">
      <div className="section-head">
        <div>
          <h2>{title}</h2>
          {sub && <p>{sub}</p>}
        </div>
        {to && (
          <Link to={to} className="text-link">
            See all <ArrowRight size={15} />
          </Link>
        )}
      </div>
      <div className="game-row">{items.map(card)}</div>
    </section>
  );
}
