import type { Metadata } from 'next';
import { MinimalFooter } from '@/components/layout/Footer';
import { MinimalNav } from '@/components/layout/Navigation';
import { ProjectsGallery } from '@/components/projects/ProjectsGallery';
import { getFooterLinks } from '@/lib/data/footer';
import { getProfile } from '@/lib/data/profile';
import { getProjects } from '@/lib/data/projects';
import { DEFAULT_PROFILE } from '@/lib/defaults';
import { buildPageMetadata } from '@/lib/seo';

export const revalidate = 3600;

export const metadata: Metadata = buildPageMetadata({
	title: 'Projects & Technical Case Studies — Harshil P',
	description:
		'Applied client-side machine learning models, geospatial analysis pipelines, and full-stack software engineering projects.',
	path: '/projects',
});

export default async function ProjectsPage() {
	const [profile, projects, footerLinks] = await Promise.all([
		getProfile(),
		getProjects(),
		getFooterLinks(),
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

			<main className="flex-1 mx-auto w-full max-w-7xl px-6 sm:px-8 md:px-12 lg:px-16 py-6 sm:py-10 space-y-8 pb-20">
				{/* Header Section */}
				<header className="space-y-3 border-b border-surface0 pb-6">
					<div className="space-y-1">
						<h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-text">Projects</h1>
						<p className="text-subtext0 text-sm font-sans max-w-2xl leading-relaxed">
							Production applications, client-side AI systems, and geospatial exploration tools.
						</p>
					</div>
				</header>

				{/* Interactive Visual Bento Gallery */}
				<ProjectsGallery projects={projects} />

				{projects.length === 0 && (
					<div className="p-12 rounded-xl border border-surface0 bg-base shadow-lg text-center text-subtext0 text-sm">
						No projects found in the repository.
					</div>
				)}
			</main>

			<MinimalFooter
				email={profile?.email}
				github={profile?.social?.github}
				linkedin={profile?.social?.linkedin}
				instagram={profile?.social?.instagram}
			/>
		</div>
	);
}
