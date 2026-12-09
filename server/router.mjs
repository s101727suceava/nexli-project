import { HttpError, sendJson } from './lib/http.mjs';
import * as auth from './controllers/auth-controller.mjs';
import * as games from './controllers/game-controller.mjs';
import * as history from './controllers/history-controller.mjs';
import * as profile from './controllers/profile-controller.mjs';
import * as recommendations from './controllers/recommendation-controller.mjs';
import * as reviews from './controllers/review-controller.mjs';
import * as steam from './controllers/steam-controller.mjs';
import * as userData from './controllers/user-data-controller.mjs';

// REST API endpoints. ":id" is a path parameter passed to the controller
const routes = [
  ['GET', '/api/health', games.getHealth],
  ['GET', '/api/games', games.listGames],
  ['GET', '/api/games/:id', games.getGameDetails],
  ['GET', '/api/games/:id/similar', games.listSimilarGames],
  ['GET', '/api/games/:id/reviews', reviews.listReviews],
  ['POST', '/api/games/:id/reviews', reviews.createReview],
  ['POST', '/api/auth/register', auth.registerUser],
  ['POST', '/api/auth/login', auth.loginUser],
  ['GET', '/api/auth/me', auth.getSignedInUser],
  ['POST', '/api/auth/logout', auth.logoutUser],
  ['PATCH', '/api/profile', profile.editProfile],
  ['GET', '/api/user-data', userData.getUserData],
  ['PUT', '/api/user/favorites', userData.saveFavorites],
  ['POST', '/api/user/favorites/toggle', userData.switchFavorite],
  ['PUT', '/api/user/preferences', userData.savePreferences],
  ['GET', '/api/user/history', history.listHistory],
  ['POST', '/api/user/activity', history.addActivity],
  ['GET', '/api/recommendations', recommendations.recommend],
  ['POST', '/api/recommendations', recommendations.recommend],
  ['POST', '/api/steam/import', steam.importLibrary],
].map(([method, path, handler]) => ({
  method,
  handler,
  pattern: new RegExp(`^${path.replace(/:(\w+)/g, '(?<$1>[^/]+)')}$`),
}));

// Turns the named groups of a matched path into decoded parameters,
// e.g. /api/games/half%20life gives { id: 'half life' }.
// A broken escape such as %E0 is the client's mistake, so it is a 400
function decodePathParams(pathname, pattern) {
  const groups = pathname.match(pattern).groups || {};
  try {
    return Object.fromEntries(Object.entries(groups).map(([key, value]) => [key, decodeURIComponent(value)]));
  } catch {
    throw new HttpError(400, 'The address contains invalid characters.');
  }
}

export async function handleRequest(req, res) {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const samePath = routes.filter((route) => route.pattern.test(url.pathname));
  const route = samePath.find((item) => item.method === req.method);

  if (!route) {
    if (samePath.length) return sendJson(res, 405, { error: 'Method not allowed' });
    return sendJson(res, 404, { error: 'Not found' });
  }

  try {
    // Decoded inside try: an error here must become a response, not stop the server
    const params = decodePathParams(url.pathname, route.pattern);
    const body = await route.handler({ req, url, params });
    sendJson(res, 200, body);
  } catch (error) {
    if (error instanceof HttpError) return sendJson(res, error.status, { error: error.message });
    console.error(`${req.method} ${url.pathname} failed:`, error);
    sendJson(res, 500, { error: 'Something went wrong on the server.' });
  }
}
