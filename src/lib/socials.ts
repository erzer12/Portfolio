import { ensureExternalUrl } from '@/lib/utils';
import type { FooterLink, Profile } from '@/types';

export type SocialCardItem = {
	id: string;
	label: string;
	url: string;
	handle: string;
	platform: string;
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

		if (segments.length > 0) {
			const candidate = segments[segments.length - 1];
			if (candidate.startsWith('@')) return candidate;
			if (
				host.includes('github.com') ||
				host.includes('x.com') ||
				host.includes('twitter.com') ||
				host.includes('instagram.com') ||
				host.includes('kaggle.com') ||
				host.includes('huggingface.co') ||
				host.includes('dev.to') ||
				host.includes('wakatime.com') ||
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

function detectPlatform(label: string, url: string): string {
	const haystack = `${label} ${url}`.toLowerCase();
	if (haystack.includes('github')) return 'github';
	if (haystack.includes('linkedin')) return 'linkedin';
	if (haystack.includes('x.com') || haystack.includes('twitter')) return 'x';
	if (haystack.includes('bsky') || haystack.includes('bluesky')) return 'bluesky';
	if (haystack.includes('instagram')) return 'instagram';
	if (haystack.includes('wakatime')) return 'wakatime';
	if (haystack.includes('kaggle')) return 'kaggle';
	if (haystack.includes('huggingface')) return 'huggingface';
	if (haystack.includes('credly')) return 'credly';
	if (haystack.includes('leetcode')) return 'leetcode';
	if (haystack.includes('codeforces')) return 'codeforces';
	if (haystack.includes('dev.to')) return 'devto';
	if (haystack.includes('youtube')) return 'youtube';
	if (haystack.includes('discord')) return 'discord';
	if (haystack.includes('medium')) return 'medium';
	if (haystack.includes('reddit')) return 'reddit';
	if (haystack.includes('mastodon')) return 'mastodon';
	if (haystack.includes('orcid')) return 'orcid';
	return 'globe';
}

/**
 * Merges profile social URLs and CMS external/footer links into deduplicated
 * social cards ordered for /socials.
 */
export function resolveSocialLinks(
	profile: Profile | null,
	footerLinks: FooterLink[] = [],
): SocialCardItem[] {
	const items: SocialCardItem[] = [];
	const seenKeys = new Set<string>();

	const pushItem = (id: string, label: string, rawUrl?: string) => {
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
		});
	};

	pushItem('social-github', 'GitHub', profile?.social?.github || 'https://github.com/erzer12');
	pushItem(
		'social-linkedin',
		'LinkedIn',
		profile?.social?.linkedin || 'https://www.linkedin.com/in/harshilp1/',
	);
	pushItem('social-x', 'X', profile?.social?.x || profile?.social?.twitter);
	pushItem('social-instagram', 'Instagram', profile?.social?.instagram);

	for (const link of footerLinks) {
		pushItem(`footer-${link.id}`, link.label, link.url);
	}

	return items;
}
