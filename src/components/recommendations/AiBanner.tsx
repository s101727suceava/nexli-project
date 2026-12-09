import { Sparkles } from "lucide-react";
import { bannerText } from "./statusText";

type Props = {
  signedIn: boolean;
  busy: boolean;
  engine: string | null;
};

export function AiBanner({ signedIn, busy, engine }: Props) {
  const active = Boolean(engine);
  const label = active ? "AI ACTIVE" : !signedIn ? "SIGN IN" : busy ? "CONNECTING" : "ALGORITHM MODE";
  return (
    <section className={`ai-recommendation-banner ${active ? "is-active" : ""}`} aria-label="AI recommendations">
      <div className="ai-banner-icon"><Sparkles size={19} /></div>
      <div className="ai-banner-copy">
        <strong>AI recommendations</strong>
        <span>{bannerText(signedIn, busy, engine)}</span>
      </div>
      <span className={`ai-banner-status ${active ? "is-active" : ""}`}>{label}</span>
    </section>
  );
}
