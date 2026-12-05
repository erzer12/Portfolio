import { ArrowUpRight, Globe } from 'lucide-react';
import type { Metadata } from 'next';
import type React from 'react';
import {
	FaBluesky,
	FaDev,
	FaDiscord,
	FaGithub,
	FaInstagram,
	FaKaggle,
	FaLinkedin,
	FaMastodon,
	FaMedium,
	FaReddit,
	FaXTwitter,
	FaYoutube,
} from 'react-icons/fa6';
import {
	SiCodeforces,
	SiCredly,
	SiHuggingface,
	SiLeetcode,
	SiOrcid,
	SiWakatime,
} from 'react-icons/si';
import { MinimalFooter } from '@/components/layout/Footer';
import { MinimalNav } from '@/components/layout/Navigation';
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

const PLATFORM_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
	github: FaGithub,
	linkedin: FaLinkedin,
	x: FaXTwitter,
	bluesky: FaBluesky,
	instagram: FaInstagram,
	wakatime: SiWakatime,
	kaggle: FaKaggle,
	huggingface: SiHuggingface,
	credly: SiCredly,
	leetcode: SiLeetcode,
	codeforces: SiCodeforces,
	devto: FaDev,
	youtube: FaYoutube,
	discord: FaDiscord,
	medium: FaMedium,
	reddit: FaReddit,
	mastodon: FaMastodon,
	orcid: SiOrcid,
	globe: Globe,
};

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
				<div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 md:py-12">
					<div className="mb-8 text-center space-y-2">
						<h1 className="text-3xl font-bold tracking-tight text-text md:text-4xl">Socials</h1>
						<p className="text-subtext0 text-base leading-relaxed md:text-lg font-sans">
							{subtitle}
						</p>
					</div>

					<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
						{socialCards.map((item) => {
							const Icon = PLATFORM_ICONS[item.platform] || Globe;
							return (
								<a
									key={item.id}
									href={item.url}
									target="_blank"
									rel="noopener noreferrer"
									aria-label={`Visit ${item.label}`}
									className="group border-surface0 bg-base hover:border-accent/30 focus:border-accent/50 focus:ring-accent/20 relative overflow-hidden rounded-xl border p-6 shadow-lg transition-all duration-300 hover:shadow-xl focus:ring-2 focus:outline-none active:scale-[0.98]"
								>
									<div className="from-accent/5 absolute inset-0 bg-gradient-to-br to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
									<div className="relative z-10">
										<div className="mb-4 flex items-center justify-between">
											<div className="bg-surface0 group-hover:bg-accent/10 flex h-12 w-12 items-center justify-center rounded-lg transition-colors duration-300 text-text group-hover:text-accent">
												<Icon className="h-6 w-6 transition-colors duration-300" />
											</div>
											<ArrowUpRight className="h-4 w-4 text-subtext1 group-hover:text-accent transition-colors duration-300" />
										</div>
										<div className="mb-2">
											<h2 className="text-text group-hover:text-accent text-lg font-semibold transition-colors duration-300">
												{item.label}
											</h2>
										</div>
										<div className="text-subtext0 flex items-center text-sm">
											<span className="truncate font-mono">{item.handle}</span>
										</div>
									</div>
									<div className="bg-accent absolute bottom-0 left-0 h-0.5 w-0 transition-all duration-300 group-hover:w-full" />
								</a>
							);
						})}
					</div>

					<div className="mt-12 text-center">
						<p className="text-subtext1 text-sm font-sans">
							Prefer email? Reach out at{' '}
							<a
								href={`mailto:${email}`}
								className="text-accent font-medium hover:underline font-mono"
							>
								{email}
							</a>
						</p>
					</div>
				</div>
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
