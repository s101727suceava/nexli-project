import { readJsonBody } from '../lib/http.mjs';
import { requireUser } from '../middleware/auth.mjs';
import { addReview, getReviews } from '../services/review-service.mjs';

export function listReviews({ params }) {
  return { reviews: getReviews(params.id) };
}

export async function createReview({ req, params }) {
  const user = requireUser(req, 'Sign in to publish a review for the community.');
  const body = await readJsonBody(req);
  return { reviews: addReview(user, params.id, body) };
}
