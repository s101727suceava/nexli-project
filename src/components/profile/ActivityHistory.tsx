import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../services/api";
import type { Game } from "../../types";

type History = {
  recommendations: { game: Game; mode: "algorithm" | "ai"; score: number; date: string }[];
  recentlyViewed: { game: Game; date: string; duration: number }[];
};

function GameList({ items }: { items: { key: string; game: Game; note: string; value: string }[] }) {
  return (
    <div className="similar-list">
      {items.map((item) => (
        <Link key={item.key} to={`/games/${item.game.id}`}>
          <img src={item.game.image} alt="" />
          <span>
            <b>{item.game.title}</b>
            <small>{item.note}</small>
          </span>
          <strong>{item.value}</strong>
        </Link>
      ))}
    </div>
  );
}

// Recently viewed games and the last recommendations saved for the account
export function ActivityHistory() {
  const [history, setHistory] = useState<History | null>(null);
  useEffect(() => {
    api.request<History>("/user/history").then(setHistory).catch(() => setHistory(null));
  }, []);
  if (!history) return null;
  const date = (value: string) => new Date(`${value.replace(" ", "T")}Z`).toLocaleDateString();
  return (
    <div className="profile-history">
      <section>
        <h2>Recently viewed</h2>
        {history.recentlyViewed.length ? (
          <GameList items={history.recentlyViewed.map((item) => ({
            key: item.game.id,
            game: item.game,
            note: `Viewed ${date(item.date)}`,
            value: `${Math.max(1, Math.round(item.duration / 60))} min`,
          }))} />
        ) : <p>Games you open will appear here.</p>}
      </section>
      <section>
        <h2>Recommendation history</h2>
        {history.recommendations.length ? (
          <GameList items={history.recommendations.map((item, i) => ({
            key: `${item.game.id}-${i}`,
            game: item.game,
            note: `${item.mode === "ai" ? "AI" : "Algorithm"} · ${date(item.date)}`,
            value: String(item.score),
          }))} />
        ) : <p>Your recommendations will be saved here.</p>}
      </section>
    </div>
  );
}
