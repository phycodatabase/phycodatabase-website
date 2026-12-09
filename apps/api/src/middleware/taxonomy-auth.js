// API-key authentication for the read-only taxonomy API.
//
// The key is a USER-SUPPLIED secret (TAXONOMY_API_KEY). When it is not set yet
// the API is in a "not configured" setup state — we surface that with a 503
// carrying the INTEGRATION_NOT_CONFIGURED marker instead of throwing a 500.
// When it IS set, every request must present a matching key via the
// `x-api-key` header or an `Authorization: Bearer <key>` header.

import {
  INTEGRATION_NOT_CONFIGURED,
  isIntegrationConfigured,
  respondNotConfigured,
} from '../utils/integrationConfig.js';

const API_KEY_ENV = 'TAXONOMY_API_KEY';

/**
 * Express middleware that enforces API-key auth on taxonomy routes.
 * - Missing configured key  -> 503 INTEGRATION_NOT_CONFIGURED (setup state)
 * - Missing/mismatched key  -> 401 Unauthorized
 * - Matching key            -> next()
 */
export function taxonomyAuth(req, res, next) {
  if (!isIntegrationConfigured(API_KEY_ENV)) {
    return respondNotConfigured(res, {
      integration: 'Taxonomy API',
      envKeys: API_KEY_ENV,
    });
  }

  const provided =
    (req.headers['x-api-key'] || '').trim() ||
    (typeof req.headers.authorization === 'string'
      ? req.headers.authorization.replace(/^Bearer\s+/i, '').trim()
      : '');

  const expected = String(process.env[API_KEY_ENV] ?? '').trim();

  if (!provided || provided !== expected) {
    return res.status(401).json({
      error: 'Unauthorized',
      message:
        'A valid API key is required. Send it via the `x-api-key` header or `Authorization: Bearer <key>`.',
    });
  }

  next();
}

export { INTEGRATION_NOT_CONFIGURED, API_KEY_ENV };
export default taxonomyAuth;
