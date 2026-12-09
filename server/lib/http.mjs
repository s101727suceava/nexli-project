const MAX_BODY_SIZE = 4_500_000;

// Error with an HTTP status. Controllers and services throw it,
// the router turns it into a JSON response
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function sendJson(res, status, body) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(JSON.stringify(body));
}

// The body is collected as raw bytes and decoded once at the end. Decoding
// every chunk separately would break letters such as "ż" that are split
// between two chunks. After the size limit the rest of the body is ignored.
export function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    let tooLarge = false;
    req.on('data', (chunk) => {
      if (tooLarge) return;
      size += chunk.length;
      if (size > MAX_BODY_SIZE) {
        tooLarge = true;
        chunks.length = 0;
        reject(new HttpError(400, 'Request body is too large.'));
        return;
      }
      chunks.push(Buffer.from(chunk));
    });
    req.on('end', () => {
      if (tooLarge) return;
      try {
        const text = Buffer.concat(chunks).toString('utf8');
        resolve(JSON.parse(text || '{}'));
      } catch {
        reject(new HttpError(400, 'Invalid JSON body.'));
      }
    });
    req.on('error', reject);
  });
}

export function getBearerToken(req) {
  return req.headers.authorization?.match(/^Bearer (.+)$/i)?.[1] || null;
}
