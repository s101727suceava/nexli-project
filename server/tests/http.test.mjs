import test from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { HttpError, getBearerToken, readJsonBody, sendJson } from '../lib/http.mjs';

// A request that sends the given chunks one after another, like node:http does
function fakeRequest(chunks, headers = {}) {
  const req = new EventEmitter();
  req.headers = headers;
  setImmediate(() => {
    for (const chunk of chunks) req.emit('data', chunk);
    req.emit('end');
  });
  return req;
}

// A response that only remembers what was written to it
function fakeResponse() {
  return {
    writeHead(status, headers) { Object.assign(this, { status, headers }); },
    end(body) { this.body = body; },
  };
}

test('HttpError keeps the status next to the message', () => {
  const error = new HttpError(404, 'Game not found');
  assert.ok(error instanceof Error);
  assert.equal(error.status, 404);
  assert.equal(error.message, 'Game not found');
});

test('sendJson writes the status, a JSON content type and no caching', () => {
  const res = fakeResponse();
  sendJson(res, 201, { ok: true });
  assert.equal(res.status, 201);
  assert.match(res.headers['Content-Type'], /application\/json/);
  assert.equal(res.headers['Cache-Control'], 'no-store');
  assert.deepEqual(JSON.parse(res.body), { ok: true });
});

test('the bearer token is read from the Authorization header', () => {
  assert.equal(getBearerToken({ headers: { authorization: 'Bearer abc123' } }), 'abc123');
  assert.equal(getBearerToken({ headers: { authorization: 'bearer abc123' } }), 'abc123');
  assert.equal(getBearerToken({ headers: { authorization: 'Basic abc123' } }), null);
  assert.equal(getBearerToken({ headers: {} }), null);
});

test('a JSON body sent in several chunks is joined and parsed', async () => {
  const body = await readJsonBody(fakeRequest([Buffer.from('{"title":'), Buffer.from('"Hades"}')]));
  assert.deepEqual(body, { title: 'Hades' });
});

test('an empty body is read as an empty object', async () => {
  assert.deepEqual(await readJsonBody(fakeRequest([])), {});
});

test('a Polish letter split between two chunks is not broken', async () => {
  const bytes = Buffer.from('{"text":"żółw"}');
  // Byte 10 is in the middle of the two bytes of "ż"
  const body = await readJsonBody(fakeRequest([bytes.subarray(0, 10), bytes.subarray(10)]));
  assert.equal(body.text, 'żółw');
});

test('a body over the size limit is rejected once with 400', async () => {
  const bigChunk = Buffer.alloc(3_000_000, 'a');
  const req = fakeRequest([bigChunk, bigChunk, bigChunk]);
  await assert.rejects(readJsonBody(req), { status: 400, message: /too large/ });
});

test('invalid JSON is rejected with 400', async () => {
  await assert.rejects(readJsonBody(fakeRequest([Buffer.from('{oops')])), { status: 400, message: /Invalid JSON/ });
});
