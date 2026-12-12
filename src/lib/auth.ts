import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';

const TOKEN_SALT = 'portfolio-admin-session-v2';
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

function signExpiry(expiresAt: number, adminCode: string): string {
	return createHmac('sha256', adminCode).update(`${TOKEN_SALT}:${expiresAt}`).digest('hex');
}

function safeEqualStrings(a: string, b: string): boolean {
	const aHash = createHash('sha256').update(a, 'utf8').digest();
	const bHash = createHash('sha256').update(b, 'utf8').digest();
	return timingSafeEqual(aHash, bHash);
}

/**
 * Constant-time passcode check comparing SHA-256 digests against ADMIN_ACCESS_CODE.
 */
export function verifyAdminPasscode(code?: string | null): boolean {
	const adminCode = process.env.ADMIN_ACCESS_CODE;
	if (!adminCode || !code) return false;
	return safeEqualStrings(code, adminCode);
}

/**
 * Creates an expirable HMAC-signed admin session cookie token (`<expiresAt>.<sig>`).
 */
export function createAdminSessionToken(): string {
	const adminCode = process.env.ADMIN_ACCESS_CODE;
	if (!adminCode) return '';
	const expiresAt = Date.now() + SESSION_TTL_MS;
	const signature = signExpiry(expiresAt, adminCode);
	return `${expiresAt}.${signature}`;
}

/**
 * Validates an expirable admin session token using constant-time comparison.
 */
export function verifyAdminSessionToken(token?: string | null): boolean {
	const adminCode = process.env.ADMIN_ACCESS_CODE;
	if (!adminCode || !token) return false;

	const dotIndex = token.indexOf('.');
	if (dotIndex <= 0) return false;

	const expiresRaw = token.slice(0, dotIndex);
	const providedSig = token.slice(dotIndex + 1);
	const expiresAt = Number(expiresRaw);

	if (!Number.isFinite(expiresAt) || expiresAt <= Date.now()) {
		return false;
	}

	const expectedSig = signExpiry(expiresAt, adminCode);
	const providedBuf = Buffer.from(providedSig, 'utf8');
	const expectedBuf = Buffer.from(expectedSig, 'utf8');

	return providedBuf.length === expectedBuf.length && timingSafeEqual(providedBuf, expectedBuf);
}

export async function requireAdminAuth() {
	const cookieStore = await cookies();
	const token = cookieStore.get('admin_token')?.value;

	if (!verifyAdminSessionToken(token)) {
		throw new Error('Unauthorized');
	}
}

export async function isAdminAuthenticated(): Promise<boolean> {
	try {
		await requireAdminAuth();
		return true;
	} catch {
		return false;
	}
}
