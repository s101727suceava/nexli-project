import { db } from '../db.mjs';

// A session is valid for 7 days, after that the user has to sign in again
export const SESSION_LIFETIME = '-7 days';

// Only a SHA-256 hash of the session token is stored in the database
const insertSession = db.prepare('INSERT INTO sessions (token_hash, user_id) VALUES (?, ?)');
const selectUser = db.prepare(`
  SELECT users.* FROM sessions
  JOIN users ON users.id = sessions.user_id
  WHERE sessions.token_hash = ? AND sessions.created_at >= datetime('now', ?)`);
const removeSession = db.prepare('DELETE FROM sessions WHERE token_hash = ?');
const removeExpired = db.prepare("DELETE FROM sessions WHERE created_at < datetime('now', ?)");

export const saveSession = (tokenHash, userId) => insertSession.run(tokenHash, userId);

export const findUserBySession = (tokenHash) => selectUser.get(tokenHash, SESSION_LIFETIME);

export const deleteSession = (tokenHash) => removeSession.run(tokenHash);

export const deleteExpiredSessions = () => removeExpired.run(SESSION_LIFETIME);
