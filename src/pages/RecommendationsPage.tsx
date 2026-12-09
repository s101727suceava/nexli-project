import { useState } from "react";
import { Sparkles } from "lucide-react";
import { AiBanner } from "../components/recommendations/AiBanner";
import { AiPicks } from "../components/recommendations/AiPicks";
import { PreferencePanel } from "../components/recommendations/PreferencePanel";
import { RecommendationCard } from "../components/recommendations/RecommendationCard";
import { statusText } from "../components/recommendations/statusText";
import { useCatalog } from "../context/CatalogContext";
import { useRecommendations } from "../hooks/useRecommendations";
import { recommend } from "../services/recommendations";
import type { SignedInUser } from "../services/storage";
import type { RecommendationResult } from "../types";

type Props = {
  fav: string[];
  toggle: (id: string) => void;
  user: SignedInUser;
  userDataReady: boolean;
};

export function RecommendationsPage({ fav, toggle, user, userDataReady }: Props) {
  const { games, genres, platforms } = useCatalog();
  const recs = useRecommendations(user, userDataReady);
  const { p, community, loading, error } = recs;
  const [mode, setMode] = useState<"ai" | "algorithm">("ai");
  const [prompt, setPrompt] = useState("");

  const signedIn = Boolean(user);
  const busy = loading || !userDataReady;
  const engine = community?.engine.startsWith("ollama:") ? community.engine.slice(7) : null;
  const algorithmResults = user && community ? community.algorithmRecommendations : recommend(games, p, fav);
  const aiResults = user && community ? community.aiRecommendations : [];
  const refresh = () => void recs.refresh(prompt);

  const renderResult = (r: RecommendationResult) => (
    <RecommendationCard key={r.game.id} result={r} isFavorite={fav.includes(r.game.id)} onToggle={() => toggle(r.game.id)} />
  );
  const tab = (value: "ai" | "algorithm", label: React.ReactNode) => (
    <button type="button" role="tab" aria-selected={mode === value} className={mode === value ? "active" : ""} onClick={() => setMode(value)}>
      {label}
    </button>
  );

  return (
    <div className="page-wrap inner-page">
      <div className="page-heading">
        <div className="eyebrow">THE GAME SPHERE MATCHMAKER</div>
        <h1>
          Your next favorite,
          <br />
          <span>found.</span>
        </h1>
        <p>
          Recommendations combine your favorite genres and games with ratings and choices from Nexli players who share similar tastes.
        </p>
      </div>
      <div className="recommendation-status">{statusText({ signedIn, busy, error, mode, community })}</div>
      <AiBanner signedIn={signedIn} busy={busy} engine={engine} />
      <div className="rec-layout">
        <PreferencePanel
          p={p}
          genres={genres}
          platforms={platforms}
          saved={recs.saved}
          signedIn={signedIn}
          onToggleChoice={recs.toggleChoice}
          onPatch={recs.patch}
          onRefresh={refresh}
        />
        <div className="rec-results">
          <div className="recommendation-mode-switch" role="tablist" aria-label="Recommendation mode">
            {tab("ai", <><Sparkles size={15} /> AI recommendations</>)}
            {tab("algorithm", "Algorithm recommendations")}
          </div>
          {mode === "ai" ? (
            <AiPicks
              signedIn={signedIn}
              loading={loading}
              busy={busy}
              engine={engine}
              error={error}
              prompt={prompt}
              onPromptChange={setPrompt}
              onAsk={refresh}
            >
              {aiResults.map(renderResult)}
            </AiPicks>
          ) : (
            <section className="rec-list-section algorithm-rec-list">
              <div className="rec-list-heading">
                <div>
                  <span className="eyebrow">NEXLI MATCHMAKER</span>
                  <h2>Algorithm recommendations</h2>
                  <p>Ranked by favorites, genres, similar players, ratings, reviews, and known release years.</p>
                </div>
                <span className="ai-banner-status">{algorithmResults.length} PICKS</span>
              </div>
              {algorithmResults.map(renderResult)}
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
