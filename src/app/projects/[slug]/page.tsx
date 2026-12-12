import {
	ArrowLeft,
	ArrowRight,
	Calendar,
	ExternalLink,
	GitCommitHorizontal,
	GitFork,
	ListTree,
	Scale,
	Star,
} from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { FaGithub } from 'react-icons/fa6';
import { MinimalFooter } from '@/components/layout/Footer';
import { MinimalNav } from '@/components/layout/Navigation';
import { ProjectMarkdown } from '@/components/projects/ProjectMarkdown';
import { ProjectMediaStage } from '@/components/projects/ProjectMediaStage';
import { getFooterLinks } from '@/lib/data/footer';
import { getProfile } from '@/lib/data/profile';
import { getProjectBySlug, getProjects } from '@/lib/data/projects';
import { DEFAULT_PROFILE } from '@/lib/defaults';
import {
	fetchGithubReadme,
	getGithubRepoTelemetry,
	getProjectPreviewImage,
	parseGithubRepoUrl,
} from '@/lib/github';
import { extractMarkdownHeadings } from '@/lib/markdown';
import { buildPageMetadata } from '@/lib/seo';
import { displayText, ensureExternalUrl } from '@/lib/utils';

export const revalidate = 3600;

type Props = { params: Promise<{ slug: string }> };

function formatShortDate(isoDate?: string): string {
	if (!isoDate) return '';
	const date = new Date(isoDate);
	if (Number.isNaN(date.getTime())) return '';
	return date.toLocaleDateString('en-US', {
		month: 'short',
		day: 'numeric',
		year: 'numeric',
	});
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	const { slug } = await params;
	const project = await getProjectBySlug(slug);

	const title = project?.title || 'Project Detail';
	const description = project?.description || 'Technical project documentation and overview';
	const previewImage = project
		? getProjectPreviewImage(project.image, ensureExternalUrl(project.github))
		: undefined;

	return buildPageMetadata({
		title: `${title} — ${DEFAULT_PROFILE.name}`,
		description,
		path: `/projects/${slug}`,
		image: previewImage || undefined,
		type: 'article',
	});
}

export default async function ProjectDetailPage({ params }: Props) {
	const { slug } = await params;

	const [profile, project, allProjects, footerLinks] = await Promise.all([
		getProfile(),
		getProjectBySlug(slug),
		getProjects(),
		getFooterLinks(),
	]);

	if (!project) {
		notFound();
	}

	const title = project.title;
	const tagline = project.description || '';
	const category = project.category || 'Engineering';
	const date = project.date || '';
	const githubUrl = ensureExternalUrl(project.github);
	const liveUrl = ensureExternalUrl(project.live);
	const tags = project.tags?.length ? project.tags : ['Engineering', 'Software'];

	const previewImage = getProjectPreviewImage(project.image, githubUrl);
	const telemetry = await getGithubRepoTelemetry(githubUrl);

	// Prefer admin-authored / synced Markdown; if blank with a GitHub repo, auto-fetch README.md
	let markdownContent = project.long_description?.trim() || '';
	if (!markdownContent && githubUrl) {
		const parsedRepo = parseGithubRepoUrl(githubUrl);
		if (parsedRepo) {
			try {
				markdownContent = await fetchGithubReadme(
					parsedRepo.owner,
					parsedRepo.repo,
					telemetry?.defaultBranch || 'main',
				);
			} catch {
				markdownContent = '';
			}
		}
	}

	const headings = extractMarkdownHeadings(markdownContent);

	const currentIndex = allProjects.findIndex((p) => p.slug === project.slug);
	const prevProject =
		allProjects.length > 1
			? currentIndex > 0
				? allProjects[currentIndex - 1]
				: allProjects[allProjects.length - 1]
			: null;
	const nextProject =
		allProjects.length > 1
			? currentIndex >= 0 && currentIndex < allProjects.length - 1
				? allProjects[currentIndex + 1]
				: allProjects[0]
			: null;

	return (
		<div className="min-h-screen bg-base text-text selection:bg-surface1 selection:text-accent font-mono transition-colors">
			<MinimalNav
				email={profile?.email ?? DEFAULT_PROFILE.email}
				github={profile?.social?.github ?? DEFAULT_PROFILE.github}
				resume={profile?.resume}
				linkedin={profile?.social?.linkedin ?? DEFAULT_PROFILE.linkedin}
				externalLinks={footerLinks}
			/>

			<main className="mx-auto max-w-7xl px-6 sm:px-8 md:px-12 lg:px-16 py-6 sm:py-10 space-y-8 pb-20">
				{/* Breadcrumb & Top Return Bar */}
				<div className="flex flex-wrap items-center justify-between gap-3">
					<nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-subtext1">
						<Link href="/" className="hover:text-accent transition-colors">
							~
						</Link>
						<span className="text-surface2">/</span>
						<Link href="/projects" className="hover:text-accent transition-colors">
							projects
						</Link>
						<span className="text-surface2">/</span>
						<span className="text-accent font-bold">{project.slug}</span>
					</nav>

					<Link
						href="/projects"
						className="inline-flex items-center gap-1.5 text-xs text-subtext1 hover:text-accent transition-colors"
					>
						<ArrowLeft className="w-3.5 h-3.5" />
						<span>Back to all projects</span>
					</Link>
				</div>

				{/* Compact Hero Banner */}
				<header className="space-y-3 border-b border-surface0 pb-6">
					<div className="flex flex-wrap items-center gap-2.5 text-xs">
						<span className="px-2.5 py-1 rounded-md bg-surface0 text-accent font-bold uppercase tracking-wider text-[11px]">
							{displayText(category)}
						</span>
						{date && (
							<span className="text-subtext1 text-[11px] font-medium">{displayText(date)}</span>
						)}
						{liveUrl && (
							<span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-green/10 border border-green/30 text-[10.5px] text-green font-semibold">
								<span className="w-1.5 h-1.5 rounded-full bg-green animate-pulse" />
								<span>Live Deployment</span>
							</span>
						)}
					</div>

					<h1 className="font-mono text-3xl sm:text-5xl font-bold tracking-tight text-text leading-tight">
						{displayText(title)}
					</h1>

					{tagline && (
						<p className="text-sm sm:text-base text-subtext0 leading-relaxed font-sans max-w-3xl">
							{displayText(tagline)}
						</p>
					)}
				</header>

				{/* ─── 2-Column Showcase: Media & Docs (Left) + Sticky Spec Rail (Right) ─── */}
				<div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
					{/* LEFT MAIN STAGE (8 cols) */}
					<div className="lg:col-span-8 space-y-8 min-w-0">
						<ProjectMediaStage
							title={displayText(title)}
							slug={project.slug}
							previewImage={previewImage}
							liveUrl={liveUrl}
							githubUrl={githubUrl}
						/>

						{/* README / Custom Project Documentation */}
						<section
							id="overview"
							className="scroll-mt-24 border border-surface0 bg-base rounded-xl p-6 sm:p-8 shadow-lg space-y-6"
						>
							<div className="flex items-center gap-2 border-b border-surface0 pb-3">
								<span className="text-accent font-bold">{'//'}</span>
								<h2 className="text-base font-bold text-text uppercase tracking-wider">
									Documentation &amp; Architecture
								</h2>
							</div>

							{markdownContent ? (
								<ProjectMarkdown content={markdownContent} />
							) : (
								<p className="text-xs sm:text-sm text-subtext0 leading-relaxed font-sans">
									{displayText(tagline || 'Detailed documentation coming soon.')}
								</p>
							)}
						</section>
					</div>

					{/* RIGHT STICKY SPEC RAIL (4 cols) */}
					<aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-5">
						{/* Card 1: Quick Links & Metadata */}
						<div className="rounded-xl border border-surface0 bg-base p-5 shadow-lg space-y-4">
							<div className="text-[11px] font-mono font-bold uppercase tracking-wider text-subtext1">
								{'// Project Spec Sheet'}
							</div>

							<div className="flex flex-col gap-2.5">
								{liveUrl && (
									<a
										href={liveUrl}
										target="_blank"
										rel="noopener noreferrer"
										className="w-full px-4 py-2.5 rounded-lg bg-accent text-accent-fg font-bold hover:brightness-110 active:scale-[0.98] transition-all inline-flex items-center justify-center gap-2 shadow-sm text-xs font-mono"
									>
										<ExternalLink className="w-3.5 h-3.5" />
										<span>Launch Live Demo</span>
									</a>
								)}

								{githubUrl && (
									<a
										href={githubUrl}
										target="_blank"
										rel="noopener noreferrer"
										className="w-full px-4 py-2.5 rounded-lg bg-surface0 hover:bg-surface1 text-text hover:text-accent border border-surface0 hover:border-accent transition-colors inline-flex items-center justify-center gap-2 text-xs font-mono font-semibold"
									>
										<FaGithub className="w-4 h-4" />
										<span>View Source on GitHub</span>
									</a>
								)}
							</div>

							<dl className="pt-3 border-t border-surface0 space-y-2.5 text-xs">
								<div className="flex items-center justify-between gap-2">
									<dt className="text-subtext1 font-mono">Category</dt>
									<dd className="text-text font-semibold text-right">{displayText(category)}</dd>
								</div>
								{date && (
									<div className="flex items-center justify-between gap-2">
										<dt className="text-subtext1 font-mono inline-flex items-center gap-1">
											<Calendar className="w-3 h-3" />
											<span>Timeline</span>
										</dt>
										<dd className="text-text font-medium text-right">{displayText(date)}</dd>
									</div>
								)}
								{telemetry?.license && (
									<div className="flex items-center justify-between gap-2">
										<dt className="text-subtext1 font-mono inline-flex items-center gap-1">
											<Scale className="w-3 h-3" />
											<span>License</span>
										</dt>
										<dd className="text-text font-medium text-right">{telemetry.license}</dd>
									</div>
								)}
							</dl>
						</div>

						{/* Card 2: Live GitHub Telemetry */}
						{telemetry && (
							<div className="rounded-xl border border-surface0 bg-base p-5 shadow-lg space-y-4">
								<div className="flex items-center justify-between">
									<span className="text-[11px] font-mono font-bold uppercase tracking-wider text-subtext1">
										{'// GitHub Telemetry'}
									</span>
									<span className="text-[10px] font-mono text-subtext0 truncate max-w-[140px]">
										{telemetry.fullName}
									</span>
								</div>

								<div className="grid grid-cols-3 gap-2 text-center">
									<div className="p-2.5 rounded-lg bg-surface0/40 border border-surface0">
										<div className="text-sm font-bold text-text inline-flex items-center gap-1">
											<Star className="w-3.5 h-3.5 text-yellow" />
											<span>{telemetry.stars}</span>
										</div>
										<div className="text-[10px] text-subtext1 mt-0.5">Stars</div>
									</div>
									<div className="p-2.5 rounded-lg bg-surface0/40 border border-surface0">
										<div className="text-sm font-bold text-text inline-flex items-center gap-1">
											<GitFork className="w-3.5 h-3.5 text-blue" />
											<span>{telemetry.forks}</span>
										</div>
										<div className="text-[10px] text-subtext1 mt-0.5">Forks</div>
									</div>
									<div className="p-2.5 rounded-lg bg-surface0/40 border border-surface0">
										<div className="text-sm font-bold text-text">{telemetry.defaultBranch}</div>
										<div className="text-[10px] text-subtext1 mt-0.5">Branch</div>
									</div>
								</div>

								{telemetry.languages.length > 0 && (
									<div className="space-y-2 pt-1">
										<div className="h-2 w-full rounded-full overflow-hidden flex bg-surface0">
											{telemetry.languages.map((lang) => (
												<div
													key={lang.name}
													style={{
														width: `${lang.percent}%`,
														backgroundColor: lang.color,
													}}
													title={`${lang.name}: ${lang.percent}%`}
												/>
											))}
										</div>
										<div className="flex flex-wrap gap-x-3 gap-y-1 text-[10.5px] font-mono text-subtext0">
											{telemetry.languages.map((lang) => (
												<span key={lang.name} className="inline-flex items-center gap-1">
													<span
														className="w-2 h-2 rounded-full inline-block"
														style={{ backgroundColor: lang.color }}
													/>
													<span className="text-text font-medium">{lang.name}</span>
													<span className="opacity-70">{lang.percent}%</span>
												</span>
											))}
										</div>
									</div>
								)}

								{telemetry.latestCommit && (
									<a
										href={telemetry.latestCommit.url}
										target="_blank"
										rel="noopener noreferrer"
										className="block pt-3 border-t border-surface0 group space-y-1"
									>
										<div className="flex items-center justify-between text-[10.5px] font-mono text-subtext1">
											<span className="inline-flex items-center gap-1 text-accent">
												<GitCommitHorizontal className="w-3.5 h-3.5" />
												<span>{telemetry.latestCommit.sha}</span>
											</span>
											<span>{formatShortDate(telemetry.latestCommit.date)}</span>
										</div>
										<p className="text-[11px] font-sans text-subtext0 group-hover:text-text line-clamp-2 transition-colors">
											{telemetry.latestCommit.message}
										</p>
									</a>
								)}
							</div>
						)}

						{/* Card 3: Tech Stack */}
						{tags.length > 0 && (
							<div className="rounded-xl border border-surface0 bg-base p-5 shadow-lg space-y-3">
								<div className="text-[11px] font-mono font-bold uppercase tracking-wider text-subtext1">
									{'// Tech Stack'}
								</div>
								<div className="flex flex-wrap gap-1.5">
									{tags.map((tag) => (
										<span
											key={tag}
											className="text-[11px] font-mono px-2.5 py-1 rounded-md bg-surface0/60 text-subtext1 border border-surface0 hover:text-text hover:border-surface1 transition-colors"
										>
											{displayText(tag)}
										</span>
									))}
								</div>
							</div>
						)}

						{/* Card 4: Table of Contents */}
						{headings.length > 0 && (
							<nav
								aria-label="On this page"
								className="rounded-xl border border-surface0 bg-base p-5 shadow-lg space-y-3"
							>
								<div className="flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-subtext1">
									<ListTree className="w-3.5 h-3.5 text-accent" />
									<span>On This Page</span>
								</div>
								<ul className="space-y-1.5 text-xs font-sans">
									<li>
										<a
											href="#overview"
											className="block text-subtext0 hover:text-accent transition-colors py-0.5"
										>
											Documentation &amp; Architecture
										</a>
									</li>
									{headings.map((h) => (
										<li
											key={h.id}
											className={h.level >= 3 ? 'pl-3' : h.level === 2 ? 'pl-1.5' : ''}
										>
											<a
												href={`#${h.id}`}
												className="block text-subtext0 hover:text-accent transition-colors py-0.5 truncate"
											>
												{h.text}
											</a>
										</li>
									))}
								</ul>
							</nav>
						)}
					</aside>
				</div>

				{/* ─── Bottom Project Navigation ───────── */}
				<footer className="border-t border-surface0 pt-6 space-y-6 font-mono text-xs">
					<div className="flex flex-col sm:flex-row items-center justify-between gap-4">
						{prevProject && (
							<Link
								href={`/projects/${prevProject.slug}`}
								className="group p-3.5 rounded-xl border border-surface0 hover:border-accent bg-base shadow-lg transition-all flex items-center gap-3 w-full sm:w-auto text-left"
							>
								<ArrowLeft className="w-4 h-4 text-subtext1 group-hover:text-accent transition-colors" />
								<div>
									<div className="text-[10px] text-subtext1">Previous Project</div>
									<div className="text-xs font-bold text-text group-hover:text-accent transition-colors">
										{displayText(prevProject.title || prevProject.slug)}
									</div>
								</div>
							</Link>
						)}

						<Link
							href="/projects"
							className="text-subtext1 hover:text-accent inline-flex items-center gap-1.5 transition-colors font-medium"
						>
							<span>All Projects Index</span>
							<span>↑</span>
						</Link>

						{nextProject && (
							<Link
								href={`/projects/${nextProject.slug}`}
								className="group p-3.5 rounded-xl border border-surface0 hover:border-accent bg-base shadow-lg transition-all flex items-center gap-3 w-full sm:w-auto text-right justify-end"
							>
								<div>
									<div className="text-[10px] text-subtext1">Next Project</div>
									<div className="text-xs font-bold text-text group-hover:text-accent transition-colors">
										{displayText(nextProject.title || nextProject.slug)}
									</div>
								</div>
								<ArrowRight className="w-4 h-4 text-subtext1 group-hover:text-accent transition-colors" />
							</Link>
						)}
					</div>
				</footer>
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
