'use client';

import { ArrowRight, ExternalLink, Search, Sparkles, X } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { FaGithub } from 'react-icons/fa6';
import { getStackIcon, ProjectCard } from '@/components/resume/ProjectCard';
import { getProjectPreviewImage } from '@/lib/github';
import { displayText, ensureExternalUrl } from '@/lib/utils';
import type { Project } from '@/types';

type Props = {
	projects: Project[];
};

function SpotlightCard({ project }: { project: Project }) {
	const [imgError, setImgError] = useState(false);
	const primaryHref = `/projects/${project.slug}`;
	const safeGithubUrl = ensureExternalUrl(project.github);
	const safeLiveUrl = ensureExternalUrl(project.live);
	const previewSrc = getProjectPreviewImage(project.image, project.github);
	const stack = project.tags?.length ? project.tags : ['Full-Stack', 'TypeScript'];
	const PrimaryIcon = getStackIcon(stack[0] || '');

	return (
		<article className="group rounded-xl border border-surface0 bg-base hover:border-surface1 transition-all duration-200 shadow-lg overflow-hidden grid grid-cols-1 lg:grid-cols-12">
			{/* Left: Browser Preview Frame (7 cols) */}
			<Link
				href={primaryHref}
				className="lg:col-span-7 flex flex-col border-b lg:border-b-0 lg:border-r border-surface0 bg-crust/70 overflow-hidden"
				aria-label={`Inspect ${project.title} showcase`}
			>
				<div className="flex items-center justify-between px-4 py-2.5 border-b border-surface0 bg-crust/90">
					<div className="flex items-center gap-1.5" aria-hidden="true">
						<span className="w-2.5 h-2.5 rounded-full bg-red/80" />
						<span className="w-2.5 h-2.5 rounded-full bg-yellow/80" />
						<span className="w-2.5 h-2.5 rounded-full bg-green/80" />
					</div>
					<span className="text-[11px] font-mono text-subtext1 truncate max-w-[240px]">
						{safeLiveUrl || `~/projects/${project.slug}`}
					</span>
					{safeLiveUrl ? (
						<span className="inline-flex items-center gap-1.5 text-[10px] font-mono text-green">
							<span className="w-1.5 h-1.5 rounded-full bg-green animate-pulse" />
							<span>Live</span>
						</span>
					) : (
						<span className="w-8" aria-hidden="true" />
					)}
				</div>

				<div className="relative flex-1 min-h-[220px] sm:min-h-[280px] bg-base overflow-hidden">
					{previewSrc && !imgError ? (
						<Image
							src={previewSrc}
							alt={`${project.title} preview`}
							fill
							unoptimized
							onError={() => setImgError(true)}
							className="object-cover object-center transition-transform duration-300 group-hover:scale-[1.02]"
						/>
					) : (
						<div className="w-full h-full flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-base via-mantle to-crust p-8">
							<div className="w-14 h-14 rounded-2xl bg-surface0/70 border border-surface0 flex items-center justify-center text-accent">
								<PrimaryIcon className="w-7 h-7" />
							</div>
							<span className="text-sm font-mono text-subtext1">{displayText(project.title)}</span>
						</div>
					)}
				</div>
			</Link>

			{/* Right: Editorial Details & Quick Actions (5 cols) */}
			<div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between space-y-6">
				<div className="space-y-4">
					<div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
						<span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-accent/15 text-accent border border-accent/30 font-bold uppercase tracking-wider">
							<Sparkles className="w-3 h-3" />
							<span>Spotlight Build</span>
						</span>
						<div className="flex items-center gap-2 text-subtext1">
							{project.category && (
								<span className="px-2 py-0.5 rounded bg-surface0 text-text font-semibold">
									{displayText(project.category)}
								</span>
							)}
							{project.date && <span>{displayText(project.date)}</span>}
						</div>
					</div>

					<div className="space-y-2.5">
						<h2 className="font-mono font-bold text-2xl sm:text-3xl text-text group-hover:text-accent transition-colors tracking-tight leading-tight">
							<Link href={primaryHref} className="hover:underline">
								{displayText(project.title)}
							</Link>
						</h2>
						<p className="font-sans text-xs sm:text-sm text-subtext0 leading-relaxed">
							{displayText(project.description)}
						</p>
					</div>

					{/* Tech Pills */}
					<div className="flex flex-wrap gap-1.5 pt-1">
						{stack.slice(0, 5).map((tech) => {
							const Icon = getStackIcon(tech);
							return (
								<span
									key={tech}
									className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border border-surface0 bg-surface0/40 text-[11px] font-mono text-subtext1"
								>
									<Icon className="w-3 h-3 flex-shrink-0" />
									<span>{displayText(tech)}</span>
								</span>
							);
						})}
						{stack.length > 5 && (
							<span className="inline-flex items-center px-2 py-0.5 rounded-full border border-surface0 bg-surface0/30 text-[11px] font-mono text-subtext1">
								+{stack.length - 5}
							</span>
						)}
					</div>
				</div>

				{/* CTA Row */}
				<div className="flex flex-wrap items-center gap-2.5 pt-4 border-t border-surface0">
					<Link
						href={primaryHref}
						className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-accent text-accent-fg font-mono text-xs font-bold hover:brightness-110 active:scale-95 transition-all shadow-sm"
					>
						<span>Explore Project</span>
						<ArrowRight className="w-3.5 h-3.5" />
					</Link>

					{safeLiveUrl && (
						<a
							href={safeLiveUrl}
							target="_blank"
							rel="noopener noreferrer"
							className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-surface0 bg-surface0/60 hover:bg-surface0 hover:border-accent text-xs font-mono text-text hover:text-accent transition-colors"
						>
							<ExternalLink className="w-3.5 h-3.5" />
							<span>Live Demo</span>
						</a>
					)}

					{safeGithubUrl && (
						<a
							href={safeGithubUrl}
							target="_blank"
							rel="noopener noreferrer"
							className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-surface0 bg-surface0/40 hover:bg-surface0 hover:border-surface1 text-xs font-mono text-subtext1 hover:text-text transition-colors"
							aria-label={`${project.title} GitHub repository`}
						>
							<FaGithub className="w-3.5 h-3.5" />
							<span>Code</span>
						</a>
					)}
				</div>
			</div>
		</article>
	);
}

export function ProjectsGallery({ projects }: Props) {
	const [selectedCategory, setSelectedCategory] = useState<string>('All');
	const [query, setQuery] = useState('');

	const categories = useMemo(() => {
		const counts = new Map<string, number>();
		for (const p of projects) {
			const cat = p.category?.trim();
			if (cat) {
				counts.set(cat, (counts.get(cat) ?? 0) + 1);
			}
		}
		return [
			{ label: 'All', count: projects.length },
			...Array.from(counts.entries()).map(([label, count]) => ({ label, count })),
		];
	}, [projects]);

	const filtered = useMemo(() => {
		const q = query.trim().toLowerCase();
		return projects.filter((p) => {
			if (selectedCategory !== 'All' && (p.category?.trim() || '') !== selectedCategory) {
				return false;
			}
			if (!q) return true;
			const haystack = [p.title, p.description, p.category, ...(p.tags || [])]
				.filter(Boolean)
				.join(' ')
				.toLowerCase();
			return haystack.includes(q);
		});
	}, [projects, selectedCategory, query]);

	const showSpotlight = selectedCategory === 'All' && !query.trim() && filtered.length > 1;
	const spotlightProject = showSpotlight ? filtered.find((p) => p.featured) || filtered[0] : null;
	const gridProjects = spotlightProject
		? filtered.filter((p) => p.id !== spotlightProject.id)
		: filtered;

	return (
		<div className="space-y-6">
			{/* Filter & Search Bar */}
			{projects.length > 0 && (
				<div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-surface0 bg-base shadow-lg p-3">
					{/* Category Tabs */}
					<div
						className="flex flex-wrap items-center gap-1.5"
						role="tablist"
						aria-label="Filter projects by category"
					>
						{categories.map((cat) => {
							const active = selectedCategory === cat.label;
							return (
								<button
									key={cat.label}
									type="button"
									role="tab"
									aria-selected={active}
									onClick={() => setSelectedCategory(cat.label)}
									className={`cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono transition-all ${
										active
											? 'bg-accent text-accent-fg font-bold shadow-sm'
											: 'text-subtext0 hover:text-text hover:bg-surface0/60'
									}`}
								>
									<span>{cat.label}</span>
									<span
										className={`text-[10px] px-1.5 py-0.2 rounded-full ${
											active ? 'bg-accent-fg/20 text-accent-fg' : 'bg-surface0 text-subtext1'
										}`}
									>
										{cat.count}
									</span>
								</button>
							);
						})}
					</div>

					{/* Search Input */}
					<div className="relative sm:w-64">
						<Search className="w-3.5 h-3.5 text-subtext1 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
						<input
							type="search"
							value={query}
							onChange={(e) => setQuery(e.target.value)}
							placeholder="Search stack or title..."
							aria-label="Search projects"
							className="w-full rounded-lg border border-surface0 bg-base pl-9 pr-8 py-1.5 text-xs font-mono text-text placeholder:text-subtext1/60 focus:outline-none focus:border-accent transition-colors"
						/>
						{query && (
							<button
								type="button"
								onClick={() => setQuery('')}
								className="cursor-pointer absolute right-2.5 top-1/2 -translate-y-1/2 text-subtext1 hover:text-text"
								aria-label="Clear search"
							>
								<X className="w-3.5 h-3.5" />
							</button>
						)}
					</div>
				</div>
			)}

			{/* Flagship Spotlight Bento Card */}
			{spotlightProject && <SpotlightCard project={spotlightProject} />}

			{/* Visual Bento Grid */}
			{gridProjects.length > 0 && (
				<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
					{gridProjects.map((project, index) => (
						<ProjectCard key={project.id} project={project} index={index + 1} />
					))}
				</div>
			)}

			{/* Filtered Empty State */}
			{projects.length > 0 && filtered.length === 0 && (
				<div className="p-10 rounded-xl border border-dashed border-surface0 bg-base shadow-lg text-center space-y-3">
					<p className="text-sm font-mono text-text font-semibold">No matching projects found.</p>
					<p className="text-xs font-sans text-subtext0">
						Try clearing your search query or switching back to all categories.
					</p>
					<button
						type="button"
						onClick={() => {
							setSelectedCategory('All');
							setQuery('');
						}}
						className="cursor-pointer inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-accent text-accent-fg text-xs font-mono font-bold"
					>
						Reset Filters
					</button>
				</div>
			)}
		</div>
	);
}
