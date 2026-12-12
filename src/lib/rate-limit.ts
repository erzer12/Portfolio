import { headers } from 'next/headers';

type RateLimitConfig = {
	/** Maximum allowed requests within the time window. */
	limit: number;
	/** Sliding/fixed window size in milliseconds. */
	windowMs: number;
};

export type RateLimitResult = {
	allowed: boolean;
	remaining: number;
	retryAfterSeconds: number;
};

type MemoryEntry = {
	count: number;
	resetAt: number;
};

const MAX_MEMORY_ENTRIES = 1000;
const memoryStore = new Map<string, MemoryEntry>();

function pruneMemoryStore(now: number) {
	if (memoryStore.size <= MAX_MEMORY_ENTRIES) return;
	for (const [k, v] of memoryStore.entries()) {
		if (v.resetAt <= now) memoryStore.delete(k);
	}
	if (memoryStore.size > MAX_MEMORY_ENTRIES) {
		const overflow = memoryStore.size - MAX_MEMORY_ENTRIES;
		let removed = 0;
		for (const k of memoryStore.keys()) {
			memoryStore.delete(k);
			removed++;
			if (removed >= overflow) break;
		}
	}
}

/**
 * Extract the best-effort client IP from reverse-proxy / Vercel headers.
 */
export async function getClientIp(): Promise<string> {
	try {
		const h = await headers();
		const forwarded = h.get('x-forwarded-for');
		if (forwarded) {
			const first = forwarded.split(',')[0]?.trim();
			if (first) return first;
		}
		const realIp = h.get('x-real-ip')?.trim();
		if (realIp) return realIp;
		const cfIp = h.get('cf-connecting-ip')?.trim();
		if (cfIp) return cfIp;
	} catch {
		// Outside request scope
	}
	return 'unknown';
}

async function checkUpstashRateLimit(
	key: string,
	config: RateLimitConfig,
): Promise<RateLimitResult | null> {
	const url = process.env.UPSTASH_REDIS_REST_URL?.trim();
	const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
	if (!url || !token) return null;

	try {
		const res = await fetch(`${url.replace(/\/$/, '')}/pipeline`, {
			method: 'POST',
			headers: {
				Authorization: `Bearer ${token}`,
				'Content-Type': 'application/json',
			},
			body: JSON.stringify([
				['INCR', key],
				['PTTL', key],
			]),
			cache: 'no-store',
		});
		if (!res.ok) return null;
		const data = (await res.json()) as Array<{ result?: number }>;
		const count = Number(data?.[0]?.result ?? 1);
		let pttl = Number(data?.[1]?.result ?? -1);

		if (pttl < 0) {
			await fetch(
				`${url.replace(/\/$/, '')}/pexpire/${encodeURIComponent(key)}/${config.windowMs}`,
				{
					method: 'POST',
					headers: { Authorization: `Bearer ${token}` },
					cache: 'no-store',
				},
			);
			pttl = config.windowMs;
		}

		const remaining = Math.max(0, config.limit - count);
		return {
			allowed: count <= config.limit,
			remaining,
			retryAfterSeconds: Math.max(1, Math.ceil(pttl / 1000)),
		};
	} catch {
		return null;
	}
}

/**
 * Checks per-IP rate limits using Upstash Redis REST when configured,
 * falling back cleanly to a bounded per-instance in-memory store.
 */
export async function checkRateLimit(
	namespace: string,
	config: RateLimitConfig,
): Promise<RateLimitResult> {
	const ip = await getClientIp();
	const key = `rl:${namespace}:${ip}`;

	const distributed = await checkUpstashRateLimit(key, config);
	if (distributed) return distributed;

	const now = Date.now();
	pruneMemoryStore(now);

	const existing = memoryStore.get(key);
	if (!existing || existing.resetAt <= now) {
		memoryStore.set(key, { count: 1, resetAt: now + config.windowMs });
		return {
			allowed: true,
			remaining: Math.max(0, config.limit - 1),
			retryAfterSeconds: Math.ceil(config.windowMs / 1000),
		};
	}

	existing.count += 1;
	const remaining = Math.max(0, config.limit - existing.count);
	return {
		allowed: existing.count <= config.limit,
		remaining,
		retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
	};
}

/**
 * Verifies a Cloudflare Turnstile response token when TURNSTILE_SECRET_KEY is configured.
 * Passes smoothly when Turnstile is not configured in the environment.
 */
export async function verifyTurnstileToken(token?: string | null): Promise<boolean> {
	const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
	if (!secret) return true;
	if (!token || typeof token !== 'string' || !token.trim()) return false;

	try {
		const ip = await getClientIp();
		const body = new URLSearchParams({
			secret,
			response: token.trim(),
		});
		if (ip !== 'unknown') body.set('remoteip', ip);

		const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
			method: 'POST',
			headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
			body: body.toString(),
			cache: 'no-store',
		});
		if (!res.ok) return false;
		const data = (await res.json()) as { success?: boolean };
		return data.success === true;
	} catch {
		return false;
	}
}
