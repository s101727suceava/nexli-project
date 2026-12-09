import { Star } from "lucide-react";
import type { Review } from "../types";

export function ReviewItem({ review: r }: { review: Review }) {
  return (
    <article className="review-card">
      <div className="review-avatar">
        {r.username.slice(0, 1).toUpperCase()}
      </div>
      <div>
        <div className="review-head">
          <b>{r.username}</b>
          <span>
            <Star size={13} fill="currentColor" /> {r.rating}/5
          </span>
          <time>{new Date(r.date).toLocaleDateString()}</time>
        </div>
        <p>{r.text}</p>
      </div>
    </article>
  );
}
