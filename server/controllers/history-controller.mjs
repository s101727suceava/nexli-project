import { readJsonBody } from '../lib/http.mjs';
import { requireUser } from '../middleware/auth.mjs';
import { getHistory, recordActivity } from '../services/history-service.mjs';

export function listHistory({ req }) {
  return getHistory(requireUser(req));
}

export async function addActivity({ req }) {
  const user = requireUser(req);
  return recordActivity(user, await readJsonBody(req));
}
