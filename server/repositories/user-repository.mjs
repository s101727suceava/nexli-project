import { db } from '../db.mjs';

const insertUser = db.prepare('INSERT INTO users (email, name, password_salt, password_hash) VALUES (?, ?, ?, ?)');
const selectByEmail = db.prepare('SELECT * FROM users WHERE email = ? COLLATE NOCASE');
const selectIdByName = db.prepare('SELECT id FROM users WHERE name = ? COLLATE NOCASE');
const selectOtherIds = db.prepare('SELECT id FROM users WHERE id != ?');
const updateProfile = db.prepare('UPDATE users SET name = ?, bio = ?, avatar = ?, cover = ? WHERE id = ?');

export function createUser({ email, name, salt, hash }) {
  const result = insertUser.run(email, name, salt, hash);
  return Number(result.lastInsertRowid);
}

export const findUserByEmail = (email) => selectByEmail.get(email);

export const findUserIdByName = (name) => selectIdByName.get(name)?.id ?? null;

export const findOtherUserIds = (userId) => selectOtherIds.all(userId).map((row) => row.id);

export function saveProfile(userId, { name, bio, avatar, cover }) {
  updateProfile.run(name, bio, avatar, cover, userId);
}
