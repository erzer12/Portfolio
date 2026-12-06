import { ArrowUpRight, Globe } from 'lucide-react';
import type React from 'react';
import {
	FaBehance,
	FaBitbucket,
	FaBluesky,
	FaCodepen,
	FaDev,
	FaDiscord,
	FaDocker,
	FaDribbble,
	FaFigma,
	FaGithub,
	FaGitlab,
	FaInstagram,
	FaKaggle,
	FaLinkedin,
	FaMastodon,
	FaMedium,
	FaNpm,
	FaPatreon,
	FaProductHunt,
	FaReddit,
	FaSpotify,
	FaStackOverflow,
	FaTelegram,
	FaThreads,
	FaTwitch,
	FaWhatsapp,
	FaXTwitter,
	FaYoutube,
} from 'react-icons/fa6';
import {
	SiBuymeacoffee,
	SiCloudflare,
	SiCodechef,
	SiCodeforces,
	SiCredly,
	SiDevpost,
	SiGeeksforgeeks,
	SiGoodreads,
	SiGooglescholar,
	SiHackerearth,
	SiHackerrank,
	SiHackthebox,
	SiHashnode,
	SiHuggingface,
	SiKofi,
	SiLeetcode,
	SiMonkeytype,
	SiNotion,
	SiOrcid,
	SiPeerlist,
	SiPostman,
	SiPypi,
	SiReplit,
	SiSubstack,
	SiTryhackme,
	SiVercel,
	SiWakatime,
} from 'react-icons/si';
import { groupSocialCardsByCategory, type SocialCardItem } from '@/lib/socials';

export const SOCIAL_PLATFORM_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
	github: FaGithub,
	linkedin: FaLinkedin,
	x: FaXTwitter,
	bluesky: FaBluesky,
	instagram: FaInstagram,
	threads: FaThreads,
	wakatime: SiWakatime,
	kaggle: FaKaggle,
	huggingface: SiHuggingface,
	credly: SiCredly,
	leetcode: SiLeetcode,
	codeforces: SiCodeforces,
	codechef: SiCodechef,
	hackerrank: SiHackerrank,
	hackerearth: SiHackerearth,
	geeksforgeeks: SiGeeksforgeeks,
	stackoverflow: FaStackOverflow,
	devto: FaDev,
	hashnode: SiHashnode,
	substack: SiSubstack,
	medium: FaMedium,
	gitlab: FaGitlab,
	bitbucket: FaBitbucket,
	codepen: FaCodepen,
	replit: SiReplit,
	npm: FaNpm,
	pypi: SiPypi,
	docker: FaDocker,
	postman: SiPostman,
	vercel: SiVercel,
	cloudflare: SiCloudflare,
	producthunt: FaProductHunt,
	devpost: SiDevpost,
	scholar: SiGooglescholar,
	monkeytype: SiMonkeytype,
	tryhackme: SiTryhackme,
	hackthebox: SiHackthebox,
	notion: SiNotion,
	figma: FaFigma,
	dribbble: FaDribbble,
	behance: FaBehance,
	youtube: FaYoutube,
	twitch: FaTwitch,
	discord: FaDiscord,
	telegram: FaTelegram,
	whatsapp: FaWhatsapp,
	reddit: FaReddit,
	mastodon: FaMastodon,
	spotify: FaSpotify,
	buymeacoffee: SiBuymeacoffee,
	kofi: SiKofi,
	patreon: FaPatreon,
	orcid: SiOrcid,
	goodreads: SiGoodreads,
	peerlist: SiPeerlist,
	globe: Globe,
};

type Props = {
	subtitle: string;
	items: SocialCardItem[];
	email: string;
};

/**
 * Shared 3-column social card bento showcase rendered by category on /socials and mirrored in Admin preview.
 */
export function SocialCardsGrid({ subtitle, items, email }: Props) {
	const groups = groupSocialCardsByCategory(items);

	return (
		<div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 md:py-12">
			<div className="mb-10 text-center space-y-2">
				<h1 className="text-3xl font-bold tracking-tight text-text md:text-4xl">Socials</h1>
				<p className="text-subtext0 text-base leading-relaxed md:text-lg font-sans">{subtitle}</p>
			</div>

			<div className="space-y-10">
				{groups.map((group) => (
					<section key={group.category} aria-label={group.category} className="space-y-4">
						<div className="flex items-center justify-between border-b border-surface0 pb-2">
							<h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-subtext1 font-mono flex items-center gap-2">
								<span className="text-accent">#</span>
								<span>{group.category}</span>
							</h2>
							<span className="text-[11px] font-mono text-overlay1">{group.items.length}</span>
						</div>

						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
							{group.items.map((item) => {
								const Icon = SOCIAL_PLATFORM_ICONS[item.platform] || Globe;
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
												<h3 className="text-text group-hover:text-accent text-lg font-semibold transition-colors duration-300">
													{item.label}
												</h3>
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
					</section>
				))}
			</div>

			<div className="mt-12 text-center">
				<p className="text-subtext1 text-sm font-sans">
					Prefer email? Reach out at{' '}
					<a href={`mailto:${email}`} className="text-accent font-medium hover:underline font-mono">
						{email}
					</a>
				</p>
			</div>
		</div>
	);
}
