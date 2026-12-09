import type { ReactNode } from "react";
import { Sparkles } from "lucide-react";

type Props = {
  signedIn: boolean;
  loading: boolean;
  busy: boolean;
  engine: string | null;
  error: string;
  prompt: string;
  onPromptChange: (value: string) => void;
  onAsk: () => void;
  children: ReactNode;
};

export function AiPicks({ signedIn, loading, busy, engine, error, prompt, onPromptChange, onAsk, children }: Props) {
  const status = engine ?? (busy ? "CONNECTING" : !signedIn ? "SIGN IN" : "OFFLINE");
  const emptyText = !signedIn
    ? "Sign in to ask the local AI for personalized picks."
    : busy
      ? "Connecting to your local AI model…"
      : "Local AI is offline. Switch to Algorithm recommendations while it is unavailable.";
  return (
    <section className="rec-list-section ai-rec-list">
      <div className="rec-list-heading">
        <div>
          <span className="eyebrow"><Sparkles size={13} /> LOCAL AI PICKS</span>
          <h2>Tell Nexli what you want to play</h2>
          <p>Describe the kind of game you want. AI will choose from Nexli’s catalogue and your community signals.</p>
        </div>
        <span className={`ai-banner-status ${engine ? "is-active" : ""}`}>{status}</span>
      </div>
      <form className="ai-prompt-form" onSubmit={(e) => { e.preventDefault(); onAsk(); }}>
        <label htmlFor="ai-game-request">Your request</label>
        <div className="ai-prompt-controls">
          <input
            id="ai-game-request"
            value={prompt}
            onChange={(e) => onPromptChange(e.target.value)}
            maxLength={600}
            placeholder="For example: a relaxing indie game with a strong story"
            disabled={!signedIn || loading}
          />
          <button className="button primary" type="submit" disabled={!signedIn || loading}>
            <Sparkles size={15} /> {loading ? "Thinking…" : "Ask AI"}
          </button>
        </div>
        <small>AI uses games and details in the Nexli catalogue. It can’t verify current prices or information the catalogue doesn’t contain.</small>
        {error && <span className="form-message">{error}</span>}
      </form>
      {engine ? children : <div className="ai-list-empty">{emptyText}</div>}
    </section>
  );
}
