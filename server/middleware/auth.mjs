import { getBearerToken, HttpError } from '../lib/http.mjs';
import { findUserByToken } from '../services/auth-service.mjs';

// Returns the signed-in user or null; the token comes from "Authorization: Bearer ..."
export const getCurrentUser = (req) => findUserByToken(getBearerToken(req)) ?? null;

// Used by endpoints that need an account. Without a valid session the request ends with 401
export function requireUser(req, message = 'Sign in to continue.') {
  const user = getCurrentUser(req);
  if (!user) throw new HttpError(401, message);
  return user;
}
