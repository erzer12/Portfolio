import { extractGithubUsername } from '@/lib/github';
import type { AboutContent, Profile } from '@/types';

/**
 * Resolves editable /about page content from profile.social.about with sensible
 * starter defaults derived from the CMS profile when not yet customized.
 */
export function resolveAboutContent(profile: Profile | null): Required<AboutContent> {
	const raw = profile?.social?.about;
	const name = profile?.name?.trim() || 'Harshil P';
	const location = profile?.location?.trim() || 'Kerala, India';
	const tagline = profile?.tagline?.trim() || 'CS Student & Builder';
	const githubUrl = profile?.social?.github?.trim() || 'https://github.com/erzer12';
	const githubHandle = extractGithubUsername(githubUrl);

	const defaultBio = [
		`**Hey!** I'm ${name} ([@${githubHandle}](${githubUrl})) — a ${tagline} based in ${location}.`,
		profile?.summary?.trim() ||
			'I enjoy building software systems, full-stack web apps, and client-side AI experiments that run fast and stay simple to use.',
		`Feel free to explore my [projects](/projects), view my [experience](/experience), or [send me a message](/contact) if you'd like to collaborate or chat.`,
	].join('\n\n');

	return {
		heading: raw?.heading?.trim() || 'About Me',
		avatar_url: raw?.avatar_url?.trim() || profile?.image?.trim() || '',
		bio_markdown: raw?.bio_markdown?.trim() || defaultBio,
		sections: Array.isArray(raw?.sections) ? raw.sections : [],
	};
}
