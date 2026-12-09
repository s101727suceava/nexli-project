import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { HttpError } from '../lib/http.mjs';
import { isValidEmail, isValidNickname } from '../lib/validation.mjs';
import { createUser, findUserByEmail, findUserIdByName } from '../repositories/user-repository.mjs';
import { deleteExpiredSessions, deleteSession, findUserBySession, saveSession } from '../repositories/session-repository.mjs';
import { checkLoginAllowed, clearFailedLogins, recordFailedLogin } from './login-limiter.mjs';
import { replaceUserFavorites } from './favorite-service.mjs';
import { saveUserPreferences } from './preference-service.mjs';

const KEY_LENGTH = 64;

// Data sent to the client never contains the password hash or salt
export const toPublicUser = (user) => ({
  email: user.email,
  name: user.name,
  bio: user.bio,
  avatar: user.avatar,
  cover: user.cover,
});

const hashToken = (token) => createHash('sha256').update(token).digest('hex');

function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, KEY_LENGTH).toString('hex');
  return { salt, hash };
}

function passwordMatches(password, user) {
  const supplied = scryptSync(password, user.password_salt, KEY_LENGTH);
  const stored = Buffer.from(user.password_hash, 'hex');
  return stored.length === supplied.length && timingSafeEqual(stored, supplied);
}

function startSession(user) {
  deleteExpiredSessions();
  const token = randomBytes(32).toString('base64url');
  saveSession(hashToken(token), user.id);
  return { user: toPublicUser(user), token };
}

export function register({ email, name, password, favoriteIds = [], preferences = {} }) {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const normalizedName = String(name || '').trim();

  if (!isValidEmail(normalizedEmail)) throw new HttpError(400, 'Enter a valid email address.');
  if (!isValidNickname(normalizedName)) throw new HttpError(400, 'Nickname must be between 2 and 24 characters.');
  if (typeof password !== 'string' || password.length < 8) {
    throw new HttpError(400, 'Use at least 8 characters for your password.');
  }
  if (findUserByEmail(normalizedEmail)) throw new HttpError(409, 'An account with this email already exists.');
  if (findUserIdByName(normalizedName)) throw new HttpError(409, 'This nickname is already taken. Choose another one.');

  const { salt, hash } = hashPassword(password);
  let userId;
  try {
    userId = createUser({ email: normalizedEmail, name: normalizedName, salt, hash });
  } catch (error) {
    if (String(error).includes('UNIQUE')) throw new HttpError(409, 'That email or nickname is already in use.');
    throw error;
  }

  // Favourites and settings chosen as a guest are moved to the new account
  replaceUserFavorites(userId, favoriteIds);
  saveUserPreferences(userId, preferences);

  return startSession({ id: userId, email: normalizedEmail, name: normalizedName, bio: '', avatar: '', cover: '' });
}

export function login({ email, password }) {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  checkLoginAllowed(normalizedEmail);
  const user = findUserByEmail(normalizedEmail);
  if (!user || typeof password !== 'string' || !passwordMatches(password, user)) {
    recordFailedLogin(normalizedEmail);
    throw new HttpError(401, 'Email or password is incorrect.');
  }
  clearFailedLogins(normalizedEmail);
  return startSession(user);
}

export const findUserByToken = (token) => (token ? findUserBySession(hashToken(token)) : null);

export function logout(token) {
  if (token) deleteSession(hashToken(token));
}
