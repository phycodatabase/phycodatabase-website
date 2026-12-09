import { Buffer } from 'node:buffer';

const POCKETBASE_HOST = 'http://localhost:8090';
const REJECTED_TOKEN_STATUSES = [400, 401, 403, 404];
const SIGN_IN_REQUIRED = { status: 401, error: 'Sign in required' };
const RATE_LIMITED = { status: 429, error: 'Too many requests, please try again later' };

function readCollectionId(token) {
	try {
		const payload = JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString('utf-8'));

		return typeof payload?.collectionId === 'string' ? payload.collectionId : null;
	} catch {
		return null;
	}
}

// Asks PocketBase to verify the token, so an expired, forged or revoked one fails.
// Returns `{ record }` for a verified caller, else the `{ status, error }` to answer with.
async function verifyCaller(req) {
	const token = req.headers.authorization?.replace(/^Bearer\s+/i, '');
	const collectionId = token ? readCollectionId(token) : null;

	if (!collectionId) {
		return SIGN_IN_REQUIRED;
	}

	// PocketBase rate-limits per IP: without the visitor's address, every
	// visitor shares this server's limit.
	const realIp = req.get('x-real-ip');
	const response = await fetch(`${POCKETBASE_HOST}/api/collections/${encodeURIComponent(collectionId)}/auth-refresh`, {
		method: 'POST',
		headers: { Authorization: token, ...(realIp && { 'X-Real-IP': realIp }) },
	});

	if (REJECTED_TOKEN_STATUSES.includes(response.status)) {
		return SIGN_IN_REQUIRED;
	}

	if (response.status === RATE_LIMITED.status) {
		return RATE_LIMITED;
	}

	if (!response.ok) {
		throw new Error(`PocketBase auth-refresh failed: ${response.status} ${response.statusText}`);
	}

	const { record } = await response.json();

	return { record };
}

export async function requireAuth(req, res, next) {
	const { record, status, error } = await verifyCaller(req);

	if (!record) {
		return res.status(status).json({ error });
	}

	req.auth = record;
	req.user = record;

	return next();
}

export async function requireAdmin(req, res, next) {
	const { record, status, error } = await verifyCaller(req);

	if (!record) {
		return res.status(status).json({ error });
	}

	if (record.role !== 'admin') {
		return res.status(403).json({ error: 'Admins only' });
	}

	req.auth = record;
	req.user = record;

	return next();
}

export default requireAuth;
