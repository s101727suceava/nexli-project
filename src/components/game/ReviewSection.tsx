import { useState } from "react";
import { ArrowRight, Star } from "lucide-react";
import { ReviewItem } from "../ReviewItem";
import type { Review } from "../../types";

type Props = {
  reviews: Review[];
  onPublish: (rating: number, text: string) => Promise<string>;
};

export function ReviewSection({ reviews, onPublish }: Props) {
  const [text, setText] = useState(""),
    [rating, setRating] = useState(0),
    [sort, setSort] = useState("newest"),
    [msg, setMsg] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!rating || text.trim().length < 12) {
      setMsg("Choose a rating and write at least 12 characters.");
      return;
    }
    try {
      setMsg(await onPublish(rating, text.trim()));
    } catch (error) {
      setMsg(error instanceof Error ? error.message : "Could not publish your review.");
      return;
    }
    setText("");
    setRating(0);
  }

  const sorted = [...reviews].sort((a, b) =>
    sort === "rating" ? b.rating - a.rating : new Date(b.date).getTime() - new Date(a.date).getTime(),
  );

  return (
    <section className="review-section">
      <div className="section-head">
        <div>
          <h2>Player reviews</h2>
          <p>Community thoughts from players.</p>
        </div>
        <select value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="newest">Newest first</option>
          <option value="rating">Highest rated</option>
        </select>
      </div>
      <form className="review-form" onSubmit={submit}>
        <div className="eyebrow">WRITE A REVIEW</div>
        <div className="stars-input" aria-label="Your rating">
          {[1, 2, 3, 4, 5].map((n) => (
            <button type="button" key={n} onClick={() => setRating(n)} aria-label={`${n} stars`}>
              <Star size={22} fill={rating >= n ? "currentColor" : "none"} />
            </button>
          ))}
          <span>{rating ? `${rating} / 5` : "Select a rating"}</span>
        </div>
        <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="What should other players know?" />
        <button className="button primary" type="submit">
          Post review <ArrowRight size={15} />
        </button>
        {msg && <span className="form-message">{msg}</span>}
      </form>
      {sorted.map((r) => <ReviewItem key={r.id} review={r} />)}
      {!reviews.length && (
        <div className="empty compact">
          <h3>No written reviews yet</h3>
          <p>Be the first to share your take.</p>
        </div>
      )}
    </section>
  );
}
