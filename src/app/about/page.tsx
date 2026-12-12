import { Mail } from 'lucide-react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { FaGithub, FaLinkedin } from 'react-icons/fa6';
import { AboutMarkdown } from '@/components/about/AboutMarkdown';
import { MinimalFooter } from '@/components/layout/Footer';
import { MinimalNav } from '@/components/layout/Navigation';
import { resolveAboutContent } from '@/lib/about';
import { getFooterLinks } from '@/lib/data/footer';
import { getProfile } from '@/lib/data/profile';
import { DEFAULT_PROFILE } from '@/lib/defaults';
import { extractGithubUsername, getLatestPortfolioCommitSha } from '@/lib/github';
import { buildPageMetadata } from '@/lib/seo';
import { ensureExternalUrl } from '@/lib/utils';

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
	const profile = await getProfile();
	const name = profile?.name?.trim() || DEFAULT_PROFILE.name;
	const about = resolveAboutContent(profile);
	return buildPageMetadata({
		title: `${about.heading} — ${name}`,
		description:
			profile?.summary || `Learn more about ${name}, background, projects, and interests.`,
		path: '/about',
		image: about.avatar_url || undefined,
		siteName: `${name} Portfolio`,
	});
}

function makeSectionId(title: string): string {
	return (
		title
			.toLowerCase()
			.trim()
			.replace(/[^a-z0-9]+/g, '-')
			.replace(/(^-|-$)/g, '') || 'section'
	);
}

export default async function AboutPage() {
	const [profile, footerLinks] = await Promise.all([getProfile(), getFooterLinks()]);

	const name = profile?.name?.trim() || DEFAULT_PROFILE.name;
	const email = profile?.email?.trim() || DEFAULT_PROFILE.email;
	const github = ensureExternalUrl(profile?.social?.github || DEFAULT_PROFILE.github);
	const linkedin = ensureExternalUrl(profile?.social?.linkedin || DEFAULT_PROFILE.linkedin);
	const githubUsername = extractGithubUsername(github);
	const lastCommitSha = await getLatestPortfolioCommitSha(githubUsername);

	const about = resolveAboutContent(profile);
	const initials = name
		.split(/\s+/)
		.map((part) => part[0])
		.filter(Boolean)
		.slice(0, 2)
		.join('')
		.toUpperCase();

	return (
		<div className="min-h-screen flex flex-col bg-base text-text selection:bg-surface1 selection:text-accent font-mono transition-colors">
			<MinimalNav
				email={email}
				github={github}
				resume={profile?.resume}
				linkedin={linkedin}
				externalLinks={footerLinks}
			/>

			<main className="flex-1 mx-auto w-full max-w-7xl px-6 sm:px-8 md:px-12 lg:px-16 py-6 sm:py-10 space-y-10 pb-20">
				{/* About Me Hero Section (Jason Cameron Layout) */}
				<section className="space-y-6">
					<h1 className="flex items-center gap-3 text-3xl font-bold md:text-4xl text-text tracking-tight">
						<span>{about.heading}</span>
					</h1>

					<div className="grid grid-cols-1 gap-6 md:grid-cols-3 items-stretch">
						{/* Left: Portrait / Visual Card */}
						<div className="md:col-span-1">
							<div className="relative h-full min-h-[260px] w-full overflow-hidden rounded-xl border border-surface0 bg-base shadow-lg">
								{about.avatar_url ? (
									<Image
										src={about.avatar_url}
										alt={name}
										fill
										unoptimized
										className="object-cover object-center transition-transform duration-300 hover:scale-[1.02]"
									/>
								) : (
									<div className="flex h-full min-h-[260px] w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-base via-mantle to-crust p-6 text-center">
										<div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-surface0 bg-surface0/60 text-2xl font-bold text-accent">
											{initials || 'HP'}
										</div>
										<div className="space-y-1">
											<p className="text-sm font-semibold text-text">{name}</p>
											<p className="text-xs text-subtext0">
												{profile?.location?.trim() || 'Kerala, India'}
											</p>
										</div>
									</div>
								)}
							</div>
						</div>

						{/* Right: Editorial Bio & Direct Channels */}
						<div className="md:col-span-2 flex flex-col justify-between space-y-4">
							<AboutMarkdown content={about.bio_markdown} />

							<div className="flex flex-wrap items-center gap-3 pt-2 font-mono text-sm text-subtext0">
								<a
									href={github}
									target="_blank"
									rel="noopener noreferrer"
									className="hover:text-accent inline-flex items-center gap-1.5 transition-colors"
								>
									<FaGithub className="h-4 w-4" />
									<span>GitHub</span>
								</a>
								<span className="text-surface1" aria-hidden="true">
									*
								</span>
								<a
									href={linkedin}
									target="_blank"
									rel="noopener noreferrer"
									className="hover:text-accent inline-flex items-center gap-1.5 transition-colors"
								>
									<FaLinkedin className="h-4 w-4" />
									<span>LinkedIn</span>
								</a>
								<span className="text-surface1" aria-hidden="true">
									*
								</span>
								<a
									href={`mailto:${email}`}
									className="hover:text-accent inline-flex items-center gap-1.5 transition-colors"
								>
									<Mail className="h-4 w-4" />
									<span>{email}</span>
								</a>
								<span className="text-surface1" aria-hidden="true">
									*
								</span>
								<Link href="/socials" className="text-accent hover:underline transition-colors">
									All Socials
								</Link>
							</div>
						</div>
					</div>
				</section>

				{/* Custom Editable Sections & Photo Galleries */}
				{about.sections.length > 0 && (
					<section aria-label="Additional About Sections" className="space-y-6">
						{about.sections.map((section) => {
							const anchorId = makeSectionId(section.title);
							return (
								<div
									key={section.id}
									id={anchorId}
									className="border-surface0 bg-base rounded-xl border p-6 shadow-lg space-y-5"
								>
									<h2 className="group flex items-center gap-2 text-xl font-semibold text-text font-mono">
										<a
											href={`#${anchorId}`}
											className="text-accent opacity-70 hover:opacity-100 transition-opacity"
											aria-label={`Link to ${section.title}`}
										>
											#
										</a>
										<span>{section.title}</span>
									</h2>

									{section.content?.trim() && <AboutMarkdown content={section.content} />}

									{section.images && section.images.length > 0 && (
										<div className="grid grid-cols-1 gap-4 md:grid-cols-3">
											{section.images.map((img, idx) => (
												<div
													key={`${section.id}-img-${
														// biome-ignore lint/suspicious/noArrayIndexKey: ordered gallery image
														idx
													}`}
													className="relative h-44 w-full overflow-hidden rounded-lg border border-surface0 shadow-sm"
												>
													<Image
														src={img.url}
														alt={img.alt || section.title}
														fill
														unoptimized
														className="object-cover transition-transform duration-300 hover:scale-[1.03]"
													/>
												</div>
											))}
										</div>
									)}
								</div>
							);
						})}
					</section>
				)}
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
