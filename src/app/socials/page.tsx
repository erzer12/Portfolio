import type { Metadata } from 'next';
import { MinimalFooter } from '@/components/layout/Footer';
import { MinimalNav } from '@/components/layout/Navigation';
import { SocialCardsGrid } from '@/components/socials/SocialCardsGrid';
import { getFooterLinks } from '@/lib/data/footer';
import { getProfile } from '@/lib/data/profile';
import { DEFAULT_PROFILE } from '@/lib/defaults';
import { extractGithubUsername, getLatestPortfolioCommitSha } from '@/lib/github';
import { buildPageMetadata } from '@/lib/seo';
import { resolveSocialLinks } from '@/lib/socials';
import { ensureExternalUrl } from '@/lib/utils';

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
	const profile = await getProfile();
	const name = profile?.name?.trim() || DEFAULT_PROFILE.name;
	return buildPageMetadata({
		title: `Socials — ${name}`,
		description: `Find ${name} across GitHub, LinkedIn, coding platforms, and the web.`,
		path: '/socials',
		siteName: `${name} Portfolio`,
	});
}

export default async function SocialsPage() {
	const [profile, footerLinks] = await Promise.all([getProfile(), getFooterLinks()]);

	const email = profile?.email?.trim() || DEFAULT_PROFILE.email;
	const github = ensureExternalUrl(profile?.social?.github || DEFAULT_PROFILE.github);
	const linkedin = ensureExternalUrl(profile?.social?.linkedin || DEFAULT_PROFILE.linkedin);
	const githubUsername = extractGithubUsername(github);
	const lastCommitSha = await getLatestPortfolioCommitSha(githubUsername);

	const subtitle = profile?.social?.socials_subtitle?.trim() || DEFAULT_PROFILE.socialsSubtitle;
	const socialCards = resolveSocialLinks(profile, footerLinks);

	return (
		<div className="min-h-screen flex flex-col bg-base text-text selection:bg-surface1 selection:text-accent font-mono transition-colors">
			<MinimalNav
				email={email}
				github={github}
				resume={profile?.resume}
				linkedin={linkedin}
				externalLinks={footerLinks}
			/>

			<main className="flex-1 px-0 py-8 md:px-5">
				<SocialCardsGrid subtitle={subtitle} items={socialCards} email={email} />
			</main>

			<MinimalFooter
				lastCommitSha={lastCommitSha}
				email={email}
				github={github}
				linkedin={linkedin}
				instagram={profile?.social?.instagram}
			/>
		</div>
	);
}
