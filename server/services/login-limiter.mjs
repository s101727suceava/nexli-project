import { HttpError } from '../lib/http.mjs';

// After 5 failed sign-in attempts for one email address, the next attempts
// are rejected until 15 minutes have passed since the first failure
const MAX_FAILED_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;
const failures = new Map();

export function checkLoginAllowed(email, now = Date.now()) {
  const entry = failures.get(email);
  if (!entry) return;
  if (now - entry.firstFailure >= WINDOW_MS) {
    failures.delete(email);
    return;
  }
  if (entry.count >= MAX_FAILED_ATTEMPTS) {
    const minutes = Math.ceil((WINDOW_MS - (now - entry.firstFailure)) / 60000);
    throw new HttpError(429, `Too many failed sign-in attempts. Try again in ${minutes} min.`);
  }
}

export function recordFailedLogin(email, now = Date.now()) {
  const entry = failures.get(email);
  if (!entry || now - entry.firstFailure >= WINDOW_MS) failures.set(email, { count: 1, firstFailure: now });
  else entry.count += 1;
}

export const clearFailedLogins = (email) => failures.delete(email);
