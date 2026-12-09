import { readJsonBody } from '../lib/http.mjs';
import { requireUser } from '../middleware/auth.mjs';
import { updateProfile } from '../services/profile-service.mjs';

export async function editProfile({ req }) {
  const user = requireUser(req);
  const body = await readJsonBody(req);
  return { user: updateProfile(user, body) };
}
