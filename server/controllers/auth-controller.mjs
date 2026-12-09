import { getBearerToken, readJsonBody } from '../lib/http.mjs';
import { requireUser } from '../middleware/auth.mjs';
import { login, logout, register, toPublicUser } from '../services/auth-service.mjs';

export async function registerUser({ req }) {
  const body = await readJsonBody(req);
  return register(body);
}

export async function loginUser({ req }) {
  const body = await readJsonBody(req);
  return login(body);
}

export function getSignedInUser({ req }) {
  const user = requireUser(req);
  return { user: toPublicUser(user) };
}

export function logoutUser({ req }) {
  logout(getBearerToken(req));
  return { ok: true };
}
