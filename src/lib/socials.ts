import { ensureExternalUrl } from '@/lib/utils';
import type { FooterLink, Profile } from '@/types';

export type SocialCardItem = {
	id: string;
	label: string;
	url: string;
	handle: string;
	platform: string;
	category: string;
};

export type SocialCardGroup = {
	category: string;
	items: SocialCardItem[];
};

/**
 * Extracts a compact display handle from a social or developer profile URL.
 */
export function extractSocialHandle(url: string, label: string): string {
	try {
		const normalized = ensureExternalUrl(url);
		const parsed = new URL(normalized);
		const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
		const segments = parsed.pathname.split('/').filter(Boolean);
		const lowerLabel = label.toLowerCase();

		if (host.includes('linkedin.com')) {
			const inIdx = segments.indexOf('in');
			if (inIdx !== -1 && segments[inIdx + 1]) return segments[inIdx + 1];
			return segments[segments.length - 1] || host;
		}

		if (host.includes('credly.com')) {
			const usersIdx = segments.indexOf('users');
			if (usersIdx !== -1 && segments[usersIdx + 1]) return segments[usersIdx + 1];
		}

		if (host.includes('bsky.app')) {
			const profIdx = segments.indexOf('profile');
			if (profIdx !== -1 && segments[profIdx + 1]) return `@${segments[profIdx + 1]}`;
		}

		if (host.includes('stackoverflow.com')) {
			const usersIdx = segments.indexOf('users');
			if (usersIdx !== -1 && segments[usersIdx + 2]) return segments[usersIdx + 2];
		}

		if (host.includes('hackerrank.com')) {
			const profIdx = segments.indexOf('profile');
			if (profIdx !== -1 && segments[profIdx + 1]) return `@${segments[profIdx + 1]}`;
		}

		if (host.includes('geeksforgeeks.org')) {
			const userIdx = segments.indexOf('user');
			if (userIdx !== -1 && segments[userIdx + 1]) return `@${segments[userIdx + 1]}`;
		}

		if (segments.length > 0) {
			const candidate = segments[segments.length - 1];
			if (candidate.startsWith('@')) return candidate;
			if (
				host.includes('github.com') ||
				host === 'x.com' ||
				host.includes('twitter.com') ||
				host.includes('instagram.com') ||
				host.includes('kaggle.com') ||
				host.includes('huggingface.co') ||
				host.includes('dev.to') ||
				host.includes('wakatime.com') ||
				host.includes('codeforces.com') ||
				host.includes('codechef.com') ||
				host.includes('leetcode.com') ||
				host.includes('hashnode.dev') ||
				host.includes('hashnode.com') ||
				host.includes('threads.net') ||
				host.includes('gitlab.com') ||
				host.includes('codepen.io') ||
				lowerLabel.includes('github') ||
				lowerLabel.includes('instagram')
			) {
				return `@${candidate}`;
			}
			return candidate;
		}

		return host;
	} catch {
		return url;
	}
}

export function detectPlatform(label: string, url: string): string {
	const cleanLabel = label.trim().toLowerCase();
	const lowerUrl = url.trim().toLowerCase();
	let host = '';
	try {
		host = new URL(ensureExternalUrl(url)).hostname.replace(/^www\./, '').toLowerCase();
	} catch {
		host = '';
	}
	const haystack = `${cleanLabel} ${host} ${lowerUrl}`;

	if (host.includes('github.com') || cleanLabel.includes('github')) return 'github';
	if (host.includes('linkedin.com') || host.includes('lnkd.in') || cleanLabel.includes('linkedin'))
		return 'linkedin';
	if (
		host === 'x.com' ||
		host.includes('twitter.com') ||
		cleanLabel === 'x' ||
		cleanLabel.includes('x / twitter') ||
		cleanLabel.includes('twitter')
	)
		return 'x';
	if (host.includes('bsky.app') || haystack.includes('bluesky')) return 'bluesky';
	if (host.includes('instagram.com') || cleanLabel.includes('instagram')) return 'instagram';
	if (host.includes('threads.net') || cleanLabel.includes('threads')) return 'threads';
	if (haystack.includes('wakatime')) return 'wakatime';
	if (haystack.includes('kaggle')) return 'kaggle';
	if (haystack.includes('huggingface') || haystack.includes('hugging face')) return 'huggingface';
	if (haystack.includes('credly')) return 'credly';
	if (haystack.includes('leetcode')) return 'leetcode';
	if (haystack.includes('codeforces')) return 'codeforces';
	if (haystack.includes('codechef')) return 'codechef';
	if (haystack.includes('hackerrank')) return 'hackerrank';
	if (haystack.includes('hackerearth')) return 'hackerearth';
	if (haystack.includes('geeksforgeeks') || cleanLabel === 'gfg') return 'geeksforgeeks';
	if (haystack.includes('stackoverflow') || haystack.includes('stack overflow'))
		return 'stackoverflow';
	if (host.includes('dev.to') || cleanLabel === 'dev.to' || cleanLabel === 'dev') return 'devto';
	if (haystack.includes('hashnode')) return 'hashnode';
	if (haystack.includes('substack')) return 'substack';
	if (haystack.includes('medium.com') || cleanLabel.includes('medium')) return 'medium';
	if (haystack.includes('gitlab')) return 'gitlab';
	if (haystack.includes('bitbucket')) return 'bitbucket';
	if (haystack.includes('codepen')) return 'codepen';
	if (haystack.includes('replit')) return 'replit';
	if (host.includes('npmjs.com') || cleanLabel === 'npm') return 'npm';
	if (host.includes('pypi.org') || cleanLabel === 'pypi') return 'pypi';
	if (host.includes('hub.docker.com') || cleanLabel.includes('docker')) return 'docker';
	if (haystack.includes('postman')) return 'postman';
	if (haystack.includes('vercel')) return 'vercel';
	if (haystack.includes('cloudflare')) return 'cloudflare';
	if (haystack.includes('producthunt') || haystack.includes('product hunt')) return 'producthunt';
	if (haystack.includes('devpost')) return 'devpost';
	if (haystack.includes('scholar.google') || haystack.includes('google scholar')) return 'scholar';
	if (haystack.includes('monkeytype')) return 'monkeytype';
	if (haystack.includes('tryhackme')) return 'tryhackme';
	if (haystack.includes('hackthebox') || haystack.includes('hack the box')) return 'hackthebox';
	if (haystack.includes('notion.')) return 'notion';
	if (haystack.includes('figma.com') || cleanLabel.includes('figma')) return 'figma';
	if (haystack.includes('dribbble')) return 'dribbble';
	if (haystack.includes('behance')) return 'behance';
	if (haystack.includes('youtube.com') || host === 'youtu.be' || cleanLabel.includes('youtube'))
		return 'youtube';
	if (haystack.includes('twitch.tv') || cleanLabel.includes('twitch')) return 'twitch';
	if (haystack.includes('discord')) return 'discord';
	if (host === 't.me' || haystack.includes('telegram')) return 'telegram';
	if (host === 'wa.me' || haystack.includes('whatsapp')) return 'whatsapp';
	if (haystack.includes('reddit')) return 'reddit';
	if (haystack.includes('mastodon')) return 'mastodon';
	if (haystack.includes('spotify')) return 'spotify';
	if (haystack.includes('buymeacoffee') || haystack.includes('buy me a coffee'))
		return 'buymeacoffee';
	if (haystack.includes('ko-fi') || cleanLabel === 'kofi') return 'kofi';
	if (haystack.includes('patreon')) return 'patreon';
	if (haystack.includes('orcid')) return 'orcid';
	if (haystack.includes('goodreads')) return 'goodreads';
	if (haystack.includes('peerlist')) return 'peerlist';
	return 'globe';
}

/**
 * Merges profile social URLs and CMS external/footer links into deduplicated
 * social cards with categories preserved for /socials.
 */
export function resolveSocialLinks(
	profile: Profile | null,
	footerLinks: FooterLink[] = [],
): SocialCardItem[] {
	const items: SocialCardItem[] = [];
	const seenKeys = new Set<string>();

	const pushItem = (id: string, label: string, rawUrl?: string, category = 'Core Socials') => {
		const trimmedUrl = rawUrl?.trim();
		if (!trimmedUrl) return;
		const url = ensureExternalUrl(trimmedUrl);
		if (!url || url.startsWith('mailto:')) return;

		const key = label.trim().toLowerCase();
		const normUrl = url.replace(/\/+$/, '').toLowerCase();
		if (seenKeys.has(key) || seenKeys.has(normUrl)) return;

		seenKeys.add(key);
		seenKeys.add(normUrl);
		items.push({
			id,
			label: label.trim(),
			url,
			handle: extractSocialHandle(url, label),
			platform: detectPlatform(label, url),
			category: category.trim() || 'Other Links',
		});
	};

	pushItem(
		'social-github',
		'GitHub',
		profile?.social?.github || 'https://github.com/erzer12',
		'Core Socials',
	);
	pushItem(
		'social-linkedin',
		'LinkedIn',
		profile?.social?.linkedin || 'https://www.linkedin.com/in/harshilp1/',
		'Core Socials',
	);
	pushItem('social-x', 'X', profile?.social?.x || profile?.social?.twitter, 'Core Socials');
	pushItem('social-instagram', 'Instagram', profile?.social?.instagram, 'Core Socials');

	const sortedLinks = [...footerLinks].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
	for (const link of sortedLinks) {
		pushItem(
			`footer-${link.id}`,
			link.label,
			link.url,
			link.category?.trim() || 'Coding & AI Profiles',
		);
	}

	return items;
}

/**
 * Groups social cards by category while preserving encounter order (controlled by CMS ordering).
 */
export function groupSocialCardsByCategory(items: SocialCardItem[]): SocialCardGroup[] {
	const map = new Map<string, SocialCardItem[]>();
	for (const item of items) {
		const cat = item.category?.trim() || 'Other Links';
		const list = map.get(cat);
		if (list) {
			list.push(item);
		} else {
			map.set(cat, [item]);
		}
	}
	return Array.from(map.entries()).map(([category, groupItems]) => ({
		category,
		items: groupItems,
	}));
}
