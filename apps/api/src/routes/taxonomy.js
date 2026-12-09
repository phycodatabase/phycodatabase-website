// Read-only Taxonomy REST API for PhycoDatabase.
//
// Exposes algae (Darwin Core) records as JSON so external clients such as
// R / Python can fetch taxonomy data programmatically. All data access is
// read-only. Every endpoint except `/status` requires a valid API key
// (see middleware/taxonomy-auth.js).
//
// Endpoints:
//   GET /taxonomy/status            (public)  { configured: boolean }
//   GET /taxonomy/search            (auth)    ?taxonId=&occurrenceId=&scientificName=&page=&perPage=
//   GET /taxonomy/:id               (auth)    single record by record id
//   GET /taxonomy                   (auth)    paginated list (newest first)

import { Router } from 'express';
import pocketbaseClient from '../utils/pocketbaseClient.js';
import { taxonomyAuth } from '../middleware/taxonomy-auth.js';
import { isIntegrationConfigured } from '../utils/integrationConfig.js';

const router = Router();

const COLLECTION = 'algae';
const MAX_PER_PAGE = 200;
const DEFAULT_PER_PAGE = 50;

// Fields exposed to API consumers (the full Darwin Core set on the record).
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

// Public status endpoint so clients can check whether the API key has been
// configured before attempting an authenticated call.
router.get('/taxonomy/status', (req, res) => {
  res.json({ configured: isIntegrationConfigured('TAXONOMY_API_KEY') });
});

// Apply API-key auth to every remaining taxonomy route.
router.use('/taxonomy', taxonomyAuth);

// Paginated list, newest first.
router.get('/taxonomy', async (req, res) => {
  const page = sanitizeInt(req.query.page, 1);
  const perPage = sanitizeInt(req.query.perPage, DEFAULT_PER_PAGE, MAX_PER_PAGE);

  const result = await pocketbaseClient.collection(COLLECTION).getList(page, perPage, {
    sort: '-created',
    fields: PUBLIC_FIELDS.join(','),
    $autoCancel: false,
  });

  res.json({
    page: result.page,
    perPage: result.perPage,
    totalItems: result.totalItems,
    totalPages: result.totalPages,
    items: result.items.map(project),
  });
});

// Search by Taxon ID, Occurrence ID, and/or Scientific Name.
router.get('/taxonomy/search', async (req, res) => {
  const { taxonId, occurrenceId, scientificName } = req.query;

  if (!taxonId && !occurrenceId && !scientificName) {
    return res.status(422).json({
      error: 'Validation error',
      message:
        'At least one search parameter is required: taxonId, occurrenceId, or scientificName.',
    });
  }

  const filters = [];
  const params = {};

  if (taxonId) {
    filters.push('taxonId = {:taxonId}');
    params.taxonId = String(taxonId);
  }
  if (occurrenceId) {
    filters.push('occurrenceID = {:occurrenceId}');
    params.occurrenceId = String(occurrenceId);
  }
  if (scientificName) {
    filters.push('scientificName = {:scientificName}');
    params.scientificName = String(scientificName);
  }

  const filter = pocketbaseClient.filter(filters.join(' && '), params);

  const page = sanitizeInt(req.query.page, 1);
  const perPage = sanitizeInt(req.query.perPage, DEFAULT_PER_PAGE, MAX_PER_PAGE);

  const result = await pocketbaseClient.collection(COLLECTION).getList(page, perPage, {
    filter,
    sort: '-created',
    fields: PUBLIC_FIELDS.join(','),
    $autoCancel: false,
  });

  res.json({
    query: { taxonId: taxonId || null, occurrenceId: occurrenceId || null, scientificName: scientificName || null },
    page: result.page,
    perPage: result.perPage,
    totalItems: result.totalItems,
    totalPages: result.totalPages,
    items: result.items.map(project),
  });
});

// Single record by record id.
router.get('/taxonomy/:id', async (req, res) => {
  const { id } = req.params;
  if (!id) {
    return res.status(422).json({ error: 'Validation error', message: 'Record id is required.' });
  }

  try {
    const record = await pocketbaseClient.collection(COLLECTION).getOne(id, {
      fields: PUBLIC_FIELDS.join(','),
      $autoCancel: false,
    });
    res.json(project(record));
  } catch (err) {
    // PocketBase returns status 404 for missing records.
    if (err && err.status === 404) {
      return res.status(404).json({ error: 'Not found', message: `No taxonomy record with id '${id}'.` });
    }
    throw err;
  }
});

export default router;
