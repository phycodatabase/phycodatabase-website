// Public read-only data API for PhycoDatabase.
//
// Returns a paginated list of algae (Darwin Core) records as JSON so anyone
// can browse the public catalog programmatically — no API key required.
// This is intentionally separate from the authenticated `/taxonomy/*` API,
// which remains protected and unchanged.
//
// Endpoint (public): GET /hcgi/api/data?page=&perPage=
// Always responds with a valid JSON body and Content-Type: application/json,
// including when the list is empty or when the database cannot be reached.

import pocketbaseClient from '../utils/pocketbaseClient.js';
import logger from '../utils/logger.js';

const COLLECTION = 'algae';
const MAX_PER_PAGE = 100;
const DEFAULT_PER_PAGE = 25;

// API key (user-supplied secret) required on every request via the `x-api-key`
// header. The value lives only in the server environment (TAXONOMY_API_KEY)
// and is never logged, hardcoded, or returned in any response.
const API_KEY_ENV = 'TAXONOMY_API_KEY';

// Constant-time string comparison to avoid timing-based key enumeration.
function keysMatch(provided, expected) {
  const a = String(provided ?? '');
  const b = String(expected ?? '');
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

// Fields exposed to public consumers (read-only, no sensitive metadata).
const PUBLIC_FIELDS = [
  'id',
  'occurrenceID',
  'scientificName',
  'scientificNameAuthorship',
  'kingdom',
  'phylum',
  'class',
  'order',
  'family',
  'genus',
  'specificEpithet',
  'taxonRank',
  'taxonId',
  'countryCode',
  'country',
  'stateProvince',
  'county',
  'locality',
  'island',
  'waterbody',
  'habitat',
  'decimalLatitude',
  'decimalLongitude',
  'eventDate',
  'year',
  'month',
  'recordedBy',
  'identifiedBy',
  'collectionCode',
  'catalogNumber',
  'publishedIn',
  'remarks',
  'endemicStatus',
  'created',
  'updated',
];

function sanitizeInt(value, fallback, max) {
  const n = Number.parseInt(value, 10);
  if (!Number.isFinite(n) || n < 1) return fallback;
  return max ? Math.min(n, max) : n;
}

function project(record) {
  if (!record) return null;
  const out = {};
  for (const key of PUBLIC_FIELDS) {
    if (key in record) out[key] = record[key];
  }
  return out;
}

export default async (req, res) => {
  // Always respond as JSON, even for errors, so browsers/clients never see a
  // blank or HTML page.
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  // --- Authentication: require a valid `x-api-key` header on every request ---
  const providedKey =
    typeof req.headers['x-api-key'] === 'string'
      ? req.headers['x-api-key'].trim()
      : '';

  // No header at all -> 401 Unauthorized.
  if (!providedKey) {
    return res.status(401).json({
      ok: false,
      error: 'Unauthorized',
      message:
        'An API key is required. Send it via the `x-api-key` header.',
    });
  }

  const expectedKey = String(process.env[API_KEY_ENV] ?? '').trim();

  // Header present but missing/wrong value (or key not yet configured on the
  // server) -> 403 Forbidden. The response never reveals which case occurred.
  if (!expectedKey || !keysMatch(providedKey, expectedKey)) {
    return res.status(403).json({
      ok: false,
      error: 'Forbidden',
      message: 'Invalid API key.',
    });
  }
  // --- End authentication ---

  const page = sanitizeInt(req.query.page, 1);
  const perPage = sanitizeInt(req.query.perPage, DEFAULT_PER_PAGE, MAX_PER_PAGE);

  let result;
  try {
    result = await pocketbaseClient.collection(COLLECTION).getList(page, perPage, {
      sort: '-created',
      fields: PUBLIC_FIELDS.join(','),
      $autoCancel: false,
    });
  } catch (err) {
    logger.error('public-data: failed to fetch algae records:', err?.message || err);
    return res.status(503).json({
      ok: false,
      error: 'Database unavailable',
      message:
        'The algae database could not be reached right now. Please try again later.',
      page,
      perPage,
      totalItems: 0,
      totalPages: 0,
      items: [],
    });
  }

  const items = Array.isArray(result?.items) ? result.items.map(project) : [];

  return res.status(200).json({
    ok: true,
    page: result?.page ?? page,
    perPage: result?.perPage ?? perPage,
    totalItems: result?.totalItems ?? items.length,
    totalPages: result?.totalPages ?? (items.length > 0 ? 1 : 0),
    items,
  });
};
