import type { Metadata } from 'next';
import { MinimalFooter } from '@/components/layout/Footer';
import { MinimalNav } from '@/components/layout/Navigation';
import { SocialCardsGrid } from '@/components/socials/SocialCardsGrid';
import { getFooterLinks } from '@/lib/data/footer';
import { getProfile } from '@/lib/data/profile';
import { extractGithubUsername, getLatestPortfolioCommitSha } from '@/lib/github';
import { resolveSocialLinks } from '@/lib/socials';
import { ensureExternalUrl } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
	const profile = await getProfile();
	const name = profile?.name?.trim() || 'Harshil P';
	return {
		title: `Socials — ${name}`,
		description: `Find ${name} across GitHub, LinkedIn, coding platforms, and the web.`,
	};
}

export default async function SocialsPage() {
	const [profile, footerLinks] = await Promise.all([getProfile(), getFooterLinks()]);

	const name = profile?.name?.trim() || 'Harshil P';
	const email = profile?.email?.trim() || 'harshilp1234@gmail.com';
	const github = ensureExternalUrl(profile?.social?.github || 'https://github.com/erzer12');
	const linkedin = ensureExternalUrl(
		profile?.social?.linkedin || 'https://www.linkedin.com/in/harshilp1/',
	);
	const githubUsername = extractGithubUsername(github);
	const lastCommitSha = await getLatestPortfolioCommitSha(githubUsername);

	const subtitle =
		profile?.social?.socials_subtitle?.trim() ||
		"Find me across the web. Let's build something together.";
	const socialCards = resolveSocialLinks(profile, footerLinks);

	return (
		<div className="min-h-screen flex flex-col bg-base text-text selection:bg-surface1 selection:text-accent font-mono transition-colors">
			<MinimalNav
				name={name}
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
