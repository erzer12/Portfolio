import type { Metadata } from 'next';
import { MinimalFooter } from '@/components/layout/Footer';
import { MinimalNav } from '@/components/layout/Navigation';
import { AffiliationRibbon } from '@/components/resume/AffiliationRibbon';
import { DashboardWidgets } from '@/components/resume/DashboardWidgets';
import { FeaturedProjects } from '@/components/resume/FeaturedProjects';
import { Header } from '@/components/resume/Header';
import { getFooterLinks } from '@/lib/data/footer';
import { getProfile } from '@/lib/data/profile';
import { getFeaturedProjects } from '@/lib/data/projects';
import { DEFAULT_PROFILE } from '@/lib/defaults';
import { extractGithubUsername, getLatestPortfolioCommitSha, getRecentCommits } from '@/lib/github';
import { buildPageMetadata } from '@/lib/seo';

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
	const profile = await getProfile();
	const name = profile?.name?.trim() || DEFAULT_PROFILE.name;
	const tagline = profile?.tagline?.trim() || DEFAULT_PROFILE.tagline;

	return buildPageMetadata({
		title: `${name} — ${tagline}`,
		description:
			profile?.summary ||
			'Computer Science student specialized in AI/ML products and production software development.',
		path: '/',
		type: 'profile',
		siteName: `${name} Portfolio`,
	});
}

export default async function Home() {
	const [profile, featuredProjects, footerLinks] = await Promise.all([
		getProfile(),
		getFeaturedProjects(),
		getFooterLinks(),
	]);

	const githubUsername = extractGithubUsername(profile?.social?.github);
	const [lastCommitSha, recentCommits] = await Promise.all([
		getLatestPortfolioCommitSha(githubUsername),
		getRecentCommits(githubUsername),
	]);

	return (
		<div className="min-h-screen flex flex-col bg-base text-text selection:bg-surface1 selection:text-accent font-mono transition-colors">
			<MinimalNav
				email={profile?.email ?? DEFAULT_PROFILE.email}
				github={profile?.social?.github ?? DEFAULT_PROFILE.github}
				resume={profile?.resume}
				linkedin={profile?.social?.linkedin ?? DEFAULT_PROFILE.linkedin}
				externalLinks={footerLinks}
			/>

			<main className="flex-1 mx-auto w-full max-w-7xl px-6 sm:px-8 md:px-12 lg:px-16 py-6 sm:py-10 space-y-10 pb-20">
				{/* §1 Hero Section (Jason Cameron Style) */}
				<section id="about">
					<Header
						name={profile?.name ?? DEFAULT_PROFILE.name}
						tagline={profile?.tagline ?? DEFAULT_PROFILE.tagline}
						location={profile?.location ?? DEFAULT_PROFILE.location}
						status={
							profile?.social?.availability_status?.trim() || DEFAULT_PROFILE.availabilityStatus
						}
						summary={profile?.summary}
						email={profile?.email ?? DEFAULT_PROFILE.email}
						github={profile?.social?.github ?? DEFAULT_PROFILE.github}
						linkedin={profile?.social?.linkedin ?? DEFAULT_PROFILE.linkedin}
						resume={profile?.resume}
					/>
				</section>

				{/* §2 Affiliation / Role Ribbon */}
				<AffiliationRibbon items={profile?.social?.affiliations} />

				{/* §3 Featured Projects (Lab Spec Sheet Grid) */}
				<section id="projects">
					<FeaturedProjects items={featuredProjects} viewAllHref="/projects" />
				</section>

				{/* §4 Highlights Dashboard (Interactive Bento Widgets ending with Recent Engineering Activity) */}
				<section id="dashboard">
					<DashboardWidgets username={githubUsername} initialCommits={recentCommits} />
				</section>
			</main>

			{/* §5 Sticky Docked Developer Footer */}
			<MinimalFooter
				lastCommitSha={lastCommitSha}
				email={profile?.email}
				github={profile?.social?.github}
				linkedin={profile?.social?.linkedin}
				instagram={profile?.social?.instagram}
			/>
		</div>
	);
}
