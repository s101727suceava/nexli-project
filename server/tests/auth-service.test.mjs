import { db } from './memory-db.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { findUserByToken, login, register } from '../services/auth-service.mjs';

const account = { email: 'Player@Example.com', name: 'Player One', password: 'secret-password' };

test('register creates an account without exposing the password', () => {
  const result = register(account);
  assert.equal(result.user.email, 'player@example.com');
  assert.equal(result.user.password_hash, undefined);
  assert.ok(result.token.length > 20);
  assert.equal(findUserByToken(result.token).name, 'Player One');
});

test('register rejects a second account with the same email', () => {
  assert.throws(() => register({ ...account, name: 'Another Name' }), { status: 409 });
});

test('register rejects a password shorter than 8 characters', () => {
  assert.throws(() => register({ email: 'short@example.com', name: 'Shorty', password: '1234567' }), { status: 400 });
});

test('login accepts the correct password and rejects a wrong one', () => {
  assert.ok(login({ email: account.email, password: account.password }).token);
  assert.throws(() => login({ email: account.email, password: 'wrong-password' }), { status: 401 });
});

test('after five failed attempts the next sign-in is blocked with 429', () => {
  const email = 'locked@example.com';
  register({ email, name: 'Locked', password: 'correct-password' });
  for (let i = 0; i < 5; i++) {
    assert.throws(() => login({ email, password: 'bad-password' }), { status: 401 });
  }
  assert.throws(() => login({ email, password: 'correct-password' }), { status: 429 });
});

test('a session older than 7 days is no longer accepted', () => {
  const { token } = login({ email: account.email, password: account.password });
  assert.ok(findUserByToken(token));
  db.exec("UPDATE sessions SET created_at = datetime('now', '-8 days')");
  assert.equal(findUserByToken(token), undefined);
});
