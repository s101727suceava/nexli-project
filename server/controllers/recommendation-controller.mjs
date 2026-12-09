import { readJsonBody } from '../lib/http.mjs';
import { requireUser } from '../middleware/auth.mjs';
import { getRecommendations } from '../services/recommendation-service.mjs';

const MAX_REQUEST_LENGTH = 600;

// GET returns recommendations for saved preferences,
// POST can also carry a text request for the AI mode
export async function recommend({ req }) {
  const user = requireUser(req, 'Sign in to get community recommendations.');
  let playerRequest = '';
  if (req.method === 'POST') {
    const body = await readJsonBody(req);
    playerRequest = typeof body.prompt === 'string' ? body.prompt.trim().slice(0, MAX_REQUEST_LENGTH) : '';
  }
  return getRecommendations(user, playerRequest);
}
