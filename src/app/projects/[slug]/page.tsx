import {
	ArrowLeft,
	ArrowRight,
	Calendar,
	CheckCircle2,
	ExternalLink,
	GitCommitHorizontal,
	GitFork,
	Layers,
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
import { ProjectArchitectureDiagram } from '@/components/resume/ProjectArchitectureDiagram';
import { getCaseStudy } from '@/lib/data/case-studies';
import { getFooterLinks } from '@/lib/data/footer';
import { getProfile } from '@/lib/data/profile';
import { getProjectBySlug, getProjects } from '@/lib/data/projects';
import { getGithubRepoTelemetry, getProjectPreviewImage } from '@/lib/github';
import { extractMarkdownHeadings } from '@/lib/markdown';
import { displayText, ensureExternalUrl } from '@/lib/utils';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ slug: string }> };

function resolveProjectSlugs(slug: string) {
	const lower = slug.toLowerCase();
	const caseStudySlug =
		lower === 'historical-risk-explorer' || lower === 'nasa2025' ? 'h-r-e' : slug;
	const dbSlug = lower === 'h-r-e' || lower === 'historical-risk-explorer' ? 'nasa2025' : slug;
	return { caseStudySlug, dbSlug };
}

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
	const { caseStudySlug, dbSlug } = resolveProjectSlugs(slug);
	const caseStudy = getCaseStudy(caseStudySlug) || getCaseStudy(slug);
	const project = (await getProjectBySlug(dbSlug)) || (await getProjectBySlug(slug));

	const title = project?.title || caseStudy?.title || 'Project Detail';
	const description = project?.description || caseStudy?.tagline || 'Technical project detail';

	return {
		title: `${title} — Harshil P`,
		description,
	};
}

export default async function ProjectDetailPage({ params }: Props) {
	const { slug } = await params;
	const { caseStudySlug, dbSlug } = resolveProjectSlugs(slug);

	const [profile, projectFromDb, caseStudy, allProjects, footerLinks] = await Promise.all([
		getProfile(),
		getProjectBySlug(dbSlug).then((p) => p || getProjectBySlug(slug)),
		Promise.resolve(getCaseStudy(caseStudySlug) || getCaseStudy(slug)),
		getProjects(),
		getFooterLinks(),
	]);

	if (!projectFromDb && !caseStudy) {
		notFound();
	}

	const title = projectFromDb?.title || caseStudy?.title || 'Project Detail';
	const tagline = projectFromDb?.description || caseStudy?.tagline || '';
	const longDescription = projectFromDb?.long_description || '';
	const category = projectFromDb?.category || caseStudy?.category || 'Engineering';
	const date = projectFromDb?.date || caseStudy?.date || '';
	const githubUrl = ensureExternalUrl(projectFromDb?.github || caseStudy?.githubUrl);
	const liveUrl = ensureExternalUrl(projectFromDb?.live || caseStudy?.liveUrl);
	const tags = projectFromDb?.tags?.length
		? projectFromDb.tags
		: caseStudy?.techStack.flatMap((s) => s.items) || ['Engineering', 'Software'];

	const previewImage = getProjectPreviewImage(projectFromDb?.image, githubUrl);
	const telemetry = await getGithubRepoTelemetry(githubUrl);
	const headings = extractMarkdownHeadings(longDescription);

	// Determine next and previous projects for navigation
	const projectList: Array<{ slug: string; title?: string }> =
		allProjects.length > 0
			? allProjects
			: [
					{ slug: 'signstream', title: 'SignStream' },
					{ slug: 'h-r-e', title: 'Historical Risk Explorer' },
					{ slug: 'zen', title: 'Zen' },
				];
	const currentIndex = projectList.findIndex(
		(p) => p.slug === slug || p.slug === dbSlug || p.slug === caseStudySlug,
	);
	const prevProject =
		currentIndex > 0 ? projectList[currentIndex - 1] : projectList[projectList.length - 1];
	const nextProject =
		currentIndex >= 0 && currentIndex < projectList.length - 1
			? projectList[currentIndex + 1]
			: projectList[0];

	const caseStudyProblem = caseStudy?.overview?.problem;
	const caseStudySolution = caseStudy?.overview?.solution;

	return (
		<div className="min-h-screen bg-base text-text selection:bg-surface1 selection:text-accent font-mono transition-colors">
			<MinimalNav
				name={profile?.name ?? 'harshil'}
				email={profile?.email ?? 'harshilp1234@gmail.com'}
				github={profile?.social?.github ?? 'https://github.com/erzer12'}
				resume={profile?.resume}
				linkedin={profile?.social?.linkedin ?? 'https://www.linkedin.com/in/harshilp1/'}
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
						<span className="text-accent font-bold">{slug}</span>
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
						{caseStudy?.paperVenue && (
							<span className="px-2.5 py-0.5 rounded-full bg-accent/10 border border-accent/30 text-[10.5px] text-accent font-semibold">
								Published: {caseStudy.paperVenue.split('(')[0].trim()}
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

				{/* ─── 2-Column Showcase: Media & Narrative (Left) + Sticky Spec Rail (Right) ─── */}
				<div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
					{/* LEFT MAIN STAGE (8 cols) */}
					<div className="lg:col-span-8 space-y-8 min-w-0">
						{/* Interactive Media / Live App Stage */}
						<ProjectMediaStage
							title={displayText(title)}
							slug={slug}
							previewImage={previewImage}
							liveUrl={liveUrl}
							githubUrl={githubUrl}
						/>

						{/* Overview & Technical Narrative */}
						<section
							id="overview"
							className="scroll-mt-24 border border-surface0 bg-base rounded-xl p-6 sm:p-8 shadow-lg space-y-6"
						>
							<div className="flex items-center gap-2 border-b border-surface0 pb-3">
								<span className="text-accent font-bold">{'//'}</span>
								<h2 className="text-base font-bold text-text uppercase tracking-wider">
									Overview &amp; Technical Context
								</h2>
							</div>

							{/* Structured Problem & Solution Matrix (when available) */}
							{caseStudyProblem && caseStudySolution && (
								<div className="grid grid-cols-1 md:grid-cols-2 gap-5 font-sans">
									<div className="space-y-2.5 bg-surface0/30 p-5 rounded-xl border border-surface0 flex flex-col justify-between">
										<h3 className="font-mono text-xs font-bold text-text uppercase tracking-wider flex items-center gap-2">
											<span className="w-1.5 h-1.5 rounded-full bg-accent" />
											<span>Problem &amp; Motivation</span>
										</h3>
										<p className="text-xs sm:text-sm text-subtext0 leading-relaxed flex-grow">
											{displayText(caseStudyProblem)}
										</p>
									</div>

									<div className="space-y-2.5 bg-surface0/30 p-5 rounded-xl border border-surface0 flex flex-col justify-between">
										<h3 className="font-mono text-xs font-bold text-text uppercase tracking-wider flex items-center gap-2">
											<span className="w-1.5 h-1.5 rounded-full bg-accent" />
											<span>Architectural Solution</span>
										</h3>
										<p className="text-xs sm:text-sm text-subtext0 leading-relaxed flex-grow">
											{displayText(caseStudySolution)}
										</p>
									</div>
								</div>
							)}

							{/* Rich Markdown Documentation + Mermaid Diagrams */}
							{longDescription && (
								<div
									className={
										caseStudyProblem && caseStudySolution ? 'pt-4 border-t border-surface0' : ''
									}
								>
									{caseStudyProblem && caseStudySolution && (
										<h3 className="font-mono text-xs font-bold text-text uppercase tracking-wider mb-4">
											Implementation Details
										</h3>
									)}
									<ProjectMarkdown content={longDescription} />
								</div>
							)}

							{!longDescription && !caseStudyProblem && (
								<p className="text-xs sm:text-sm text-subtext0 leading-relaxed font-sans">
									{displayText(tagline || 'Detailed project documentation coming soon.')}
								</p>
							)}
						</section>

						{/* Visual Architecture Diagram & Pipeline */}
						{caseStudy?.architecture && (
							<section
								id="architecture"
								className="scroll-mt-24 border border-surface0 bg-base rounded-xl p-6 sm:p-8 shadow-lg space-y-6"
							>
								<div className="flex items-center gap-2 border-b border-surface0 pb-3">
									<span className="text-accent font-bold">{'//'}</span>
									<h2 className="text-base font-bold text-text uppercase tracking-wider">
										Execution Pipeline &amp; Architecture
									</h2>
								</div>

								{caseStudy.architecture.diagramType && (
									<ProjectArchitectureDiagram type={caseStudy.architecture.diagramType} />
								)}

								{caseStudy.architecture.steps && caseStudy.architecture.steps.length > 0 && (
									<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
										{caseStudy.architecture.steps.map((step) => (
											<div
												key={step.number}
												className="p-4 rounded-xl border border-surface0 bg-surface0/20 space-y-2 flex flex-col justify-between hover:border-surface1 transition-colors"
											>
												<div className="flex items-center justify-between font-mono text-xs">
													<span className="text-accent font-bold">{step.number}</span>
													<span className="text-[10px] px-2 py-0.5 rounded bg-surface0 text-subtext1 border border-surface0">
														{step.tech}
													</span>
												</div>
												<h4 className="font-bold text-sm text-text font-mono">{step.title}</h4>
												<p className="text-xs text-subtext0 font-sans leading-relaxed">
													{step.description}
												</p>
											</div>
										))}
									</div>
								)}
							</section>
						)}

						{/* Key Engineering Decisions & Highlights */}
						{caseStudy?.contribution && (
							<section
								id="highlights"
								className="scroll-mt-24 border border-surface0 bg-base rounded-xl p-6 sm:p-8 shadow-lg space-y-6"
							>
								<div className="flex flex-wrap items-center justify-between gap-2 border-b border-surface0 pb-3">
									<div className="flex items-center gap-2">
										<span className="text-accent font-bold">{'//'}</span>
										<h2 className="text-base font-bold text-text uppercase tracking-wider">
											Key Decisions &amp; Engineering Highlights
										</h2>
									</div>
									<span className="text-xs font-mono px-2.5 py-0.5 rounded bg-surface0 text-accent font-semibold">
										{caseStudy.contribution.nature}
									</span>
								</div>

								<div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-sans">
									{caseStudy.contribution.keyResponsibilities?.length > 0 && (
										<div className="space-y-3">
											<h3 className="font-mono text-xs font-bold text-text uppercase tracking-wider flex items-center gap-1.5">
												<CheckCircle2 className="w-3.5 h-3.5 text-accent" />
												<span>Implementation Scope</span>
											</h3>
											<ul className="space-y-2 text-xs sm:text-sm text-subtext0">
												{caseStudy.contribution.keyResponsibilities.map((resp) => (
													<li key={resp} className="flex items-start gap-2">
														<span className="text-accent font-mono select-none mt-0.5">▸</span>
														<span>{resp}</span>
													</li>
												))}
											</ul>
										</div>
									)}

									{caseStudy.contribution.technicalDecisions?.length > 0 && (
										<div className="space-y-3">
											<h3 className="font-mono text-xs font-bold text-text uppercase tracking-wider flex items-center gap-1.5">
												<Layers className="w-3.5 h-3.5 text-accent" />
												<span>Architectural Trade-offs</span>
											</h3>
											<ul className="space-y-2 text-xs sm:text-sm text-subtext0">
												{caseStudy.contribution.technicalDecisions.map((decision) => (
													<li key={decision} className="flex items-start gap-2">
														<span className="text-accent font-mono select-none mt-0.5">▸</span>
														<span>{decision}</span>
													</li>
												))}
											</ul>
										</div>
									)}
								</div>
							</section>
						)}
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
								{caseStudy?.results?.primaryMetric && (
									<div className="flex items-center justify-between gap-2">
										<dt className="text-subtext1 font-mono">Key Result</dt>
										<dd className="text-accent font-bold text-right">
											{caseStudy.results.primaryMetric}
										</dd>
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

								{/* Stats Grid */}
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

								{/* Language Breakdown Bar */}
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

								{/* Latest Commit */}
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
						{(headings.length > 0 || caseStudy?.architecture) && (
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
											Overview &amp; Technical Context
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
									{caseStudy?.architecture && (
										<li>
											<a
												href="#architecture"
												className="block text-subtext0 hover:text-accent transition-colors py-0.5"
											>
												Execution Pipeline &amp; Architecture
											</a>
										</li>
									)}
									{caseStudy?.contribution && (
										<li>
											<a
												href="#highlights"
												className="block text-subtext0 hover:text-accent transition-colors py-0.5"
											>
												Key Decisions &amp; Highlights
											</a>
										</li>
									)}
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
