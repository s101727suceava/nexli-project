import { Check, Sparkles } from "lucide-react";
import type { UserPreferences } from "../../types";

type Props = {
  p: UserPreferences;
  genres: string[];
  platforms: string[];
  saved: boolean;
  signedIn: boolean;
  onToggleChoice: (key: "genres" | "platforms", value: string) => void;
  onPatch: (key: keyof UserPreferences, value: unknown) => void;
  onRefresh: () => void;
};

function ChoiceGrid({ items, selected, onToggle }: {
  items: string[];
  selected: string[];
  onToggle: (value: string) => void;
}) {
  return (
    <div className="choice-grid">
      {items.map((x) => (
        <button key={x} className={selected.includes(x) ? "choice selected" : "choice"} onClick={() => onToggle(x)}>
          {selected.includes(x) && <Check size={13} />} {x}
        </button>
      ))}
    </div>
  );
}

export function PreferencePanel({ p, genres, platforms, saved, signedIn, onToggleChoice, onPatch, onRefresh }: Props) {
  return (
    <aside className="pref-panel">
      <div className="panel-title">
        <Sparkles size={18} />
        <h2>Your preferences</h2>
      </div>
      <p>Fine-tune what a great pick looks like for you.</p>
      <h3>Genres</h3>
      <ChoiceGrid items={genres} selected={p.genres} onToggle={(x) => onToggleChoice("genres", x)} />
      <h3>Platforms</h3>
      <ChoiceGrid items={platforms} selected={p.platforms} onToggle={(x) => onToggleChoice("platforms", x)} />
      <h3>
        Minimum player rating{" "}
        <b>{p.minRating ? p.minRating.toFixed(1) : "Any"}</b>
      </h3>
      <input
        className="range"
        type="range"
        min="0"
        max="9.5"
        step="0.5"
        value={p.minRating}
        onChange={(e) => onPatch("minRating", Number(e.target.value))}
      />
      <label className="recommendation-sharing">
        <input
          type="checkbox"
          checked={p.shareForRecommendations === true}
          onChange={(e) => onPatch("shareForRecommendations", e.target.checked)}
        />
        Let my favorites and genres help improve anonymous recommendations for other players.
      </label>
      <button className="button primary wide" onClick={onRefresh}>
        <Sparkles size={16} /> Refresh recommendations
      </button>
      {saved && (
        <p className="saved-msg">
          <Check size={14} /> {signedIn ? "Preferences saved to your Nexli account" : "Preferences saved in this browser"}
        </p>
      )}
    </aside>
  );
}
