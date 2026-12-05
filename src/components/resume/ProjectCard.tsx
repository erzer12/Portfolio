'use client';

import { ArrowUpRight, Braces, ExternalLink } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import type React from 'react';
import { useState } from 'react';
import { FaGithub } from 'react-icons/fa6';
import {
	SiCplusplus,
	SiDocker,
	SiFastapi,
	SiFlask,
	SiGit,
	SiGo,
	SiGooglegemini,
	SiHuggingface,
	SiJavascript,
	SiJupyter,
	SiLinux,
	SiMongodb,
	SiNextdotjs,
	SiNodedotjs,
	SiOnnx,
	SiPostgresql,
	SiPython,
	SiPytorch,
	SiReact,
	SiRedis,
	SiRust,
	SiStreamlit,
	SiSupabase,
	SiTailwindcss,
	SiTensorflow,
	SiTypescript,
} from 'react-icons/si';
import { getProjectPreviewImage } from '@/lib/github';
import { displayText, ensureExternalUrl } from '@/lib/utils';
import type { Project } from '@/types';

type ProjectCardProps = {
	project: Project;
	index?: number;
	showPreview?: boolean;
};

// Brand icons map with case-insensitive lookup
const STACK_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
	python: SiPython,
	streamlit: SiStreamlit,
	'jupyter notebook': SiJupyter,
	jupyter: SiJupyter,
	react: SiReact,
	'next.js': SiNextdotjs,
	nextjs: SiNextdotjs,
	tensorflow: SiTensorflow,
	pytorch: SiPytorch,
	flask: SiFlask,
	'sentence transformers': SiHuggingface,
	'hugging face': SiHuggingface,
	huggingface: SiHuggingface,
	onnx: SiOnnx,
	'onnx runtime web': SiOnnx,
	gemini: SiGooglegemini,
	typescript: SiTypescript,
	ts: SiTypescript,
	javascript: SiJavascript,
	js: SiJavascript,
	golang: SiGo,
	go: SiGo,
	rust: SiRust,
	docker: SiDocker,
	supabase: SiSupabase,
	postgresql: SiPostgresql,
	postgres: SiPostgresql,
	tailwind: SiTailwindcss,
	tailwindcss: SiTailwindcss,
	fastapi: SiFastapi,
	node: SiNodedotjs,
	'node.js': SiNodedotjs,
	'c++': SiCplusplus,
	linux: SiLinux,
	mongodb: SiMongodb,
	redis: SiRedis,
	git: SiGit,
};

export function getStackIcon(name: string) {
	const key = name.toLowerCase().trim();
	return STACK_ICONS[key] || Braces;
}

// Status accent colors mapped to Catppuccin tokens
const STATUS_ACCENT: Record<string, string> = {
	building: 'var(--color-peach)',
	active: 'var(--color-green)',
	shipped: 'var(--color-blue)',
	'web app': 'var(--color-blue)',
	'ai workflow': 'var(--color-mauve)',
	'hugging face app': 'var(--color-yellow)',
	'open source': 'var(--color-teal)',
	'data science': 'var(--color-sky)',
};

export function ProjectCard({ project, index: _index, showPreview = true }: ProjectCardProps) {
	const [imgError, setImgError] = useState(false);

	const primaryHref = `/projects/${project.slug}`;
	const safeGithubUrl = ensureExternalUrl(project.github);
	const safeLiveUrl = ensureExternalUrl(project.live);
	const previewSrc = getProjectPreviewImage(project.image, project.github);

	// Derive status and badge text
	const rawCategory = (project.category || '').toLowerCase().trim();
	let status: 'Building' | 'Active' | 'Shipped' = 'Building';
	if (rawCategory.includes('shipped') || project.live) {
		status = 'Shipped';
	} else if (rawCategory.includes('active') || project.featured) {
		status = 'Active';
	} else if (rawCategory.includes('building')) {
		status = 'Building';
	}

	const badgeText = project.category?.trim() || status;
	const accentColor =
		STATUS_ACCENT[rawCategory] || STATUS_ACCENT[status.toLowerCase()] || 'var(--color-blue)';

	const stack =
		project.tags && project.tags.length > 0 ? project.tags : ['Full-Stack', 'TypeScript'];

	// Standardized skills: show up to 3 tags + remaining count pill for uniform height & alignment
	const visibleTags = stack.slice(0, 3);
	const remainingCount = stack.length - 3;
	const PrimaryIcon = getStackIcon(stack[0] || '');

	return (
		<div
			className={`group flex flex-col justify-between rounded-xl border border-surface0 bg-base hover:bg-surface0/25 hover:border-surface1 transition-all duration-200 shadow-lg relative overflow-hidden h-full ${
				showPreview ? '' : 'min-h-[235px] sm:min-h-[255px]'
			}`}
			style={{
				borderTopWidth: '3px',
				borderTopColor: accentColor,
			}}
		>
			{/* Visual Browser Window Preview Header */}
			{showPreview && (
				<Link
					href={primaryHref}
					className="block border-b border-surface0 bg-crust/70 overflow-hidden"
					aria-label={`Open ${project.title} showcase`}
				>
					<div className="flex items-center justify-between px-3.5 py-2 border-b border-surface0 bg-crust/90">
						<div className="flex items-center gap-1.5" aria-hidden="true">
							<span className="w-2 h-2 rounded-full bg-surface2 group-hover:bg-red/80 transition-colors" />
							<span className="w-2 h-2 rounded-full bg-surface2 group-hover:bg-yellow/80 transition-colors" />
							<span className="w-2 h-2 rounded-full bg-surface2 group-hover:bg-green/80 transition-colors" />
						</div>
						<span className="text-[10px] font-mono text-subtext1 truncate max-w-[170px]">
							~/projects/{project.slug}
						</span>
						{safeLiveUrl ? (
							<span className="inline-flex items-center gap-1 text-[10px] font-mono text-green">
								<span className="w-1.5 h-1.5 rounded-full bg-green animate-pulse" />
								<span>Live</span>
							</span>
						) : (
							<span className="w-6" aria-hidden="true" />
						)}
					</div>

					<div className="relative aspect-[16/9] w-full bg-base overflow-hidden">
						{previewSrc && !imgError ? (
							<Image
								src={previewSrc}
								alt={`${project.title} preview`}
								fill
								unoptimized
								onError={() => setImgError(true)}
								className="object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
							/>
						) : (
							<div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-base via-mantle to-crust p-4">
								<div className="w-10 h-10 rounded-xl bg-surface0/70 border border-surface0 flex items-center justify-center text-accent group-hover:scale-110 transition-transform">
									<PrimaryIcon className="w-5 h-5" />
								</div>
								<span className="text-[11px] font-mono text-subtext1 truncate max-w-[85%]">
									{displayText(project.title)}
								</span>
							</div>
						)}

						<div className="absolute inset-0 bg-gradient-to-t from-crust/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-end p-2.5">
							<span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-base/90 border border-surface0 text-[10px] font-mono font-bold text-accent">
								<span>Inspect</span>
								<ArrowUpRight className="w-3 h-3" />
							</span>
						</div>
					</div>
				</Link>
			)}

			{/* Card Body */}
			<div className="p-5 sm:p-6 pb-4 flex-1 flex flex-col">
				{/* Title row: fixed min-h so description always starts at the same Y regardless of title length */}
				<div className="flex items-start justify-between gap-2.5 mb-3 min-h-[3.5rem]">
					<h3 className="font-mono font-semibold text-xl sm:text-2xl text-text group-hover:text-accent transition-colors tracking-tight leading-snug min-w-0 line-clamp-2">
						<Link href={primaryHref} className="hover:underline">
							{displayText(project.title)}
						</Link>
					</h3>

					{/* Action Buttons: Clean standalone icons */}
					<div className="flex items-center gap-1.5 flex-shrink-0 pt-0.5 text-xs font-mono text-subtext1">
						{safeGithubUrl && (
							<a
								href={safeGithubUrl}
								target="_blank"
								rel="noopener noreferrer"
								className="hover:text-accent inline-flex items-center justify-center p-1 rounded-md hover:bg-surface0/60 transition-colors"
								title="View GitHub Repository"
								aria-label={`${project.title} on GitHub`}
							>
								<FaGithub className="w-3.5 h-3.5" />
							</a>
						)}
						{safeLiveUrl && (
							<a
								href={safeLiveUrl}
								target="_blank"
								rel="noopener noreferrer"
								className="text-accent hover:underline inline-flex items-center justify-center p-1 rounded-md hover:bg-surface0/60 transition-colors"
								title="View Live Demo"
								aria-label={`${project.title} live demo`}
							>
								<ExternalLink className="w-3.5 h-3.5" />
							</a>
						)}
					</div>
				</div>

				{/* Description with room to breathe */}
				<p className="font-mono text-xs sm:text-[13px] leading-relaxed text-subtext0 line-clamp-3 mb-4 flex-grow">
					{displayText(project.description)}
				</p>

				{/* Card Foot: Status and Tag Pills */}
				<div className="pt-3.5 border-t border-surface0 mt-auto">
					<div className="flex items-center justify-between mb-2">
						<span
							className="font-mono text-[11px] font-semibold uppercase tracking-wider flex items-center gap-1.5"
							style={{ color: accentColor }}
						>
							<span
								className="w-1.5 h-1.5 rounded-full inline-block"
								style={{ backgroundColor: accentColor }}
							/>
							<span>{displayText(badgeText)}</span>
						</span>

						{project.date && (
							<span className="font-mono text-[10.5px] text-subtext1 opacity-70">
								{displayText(project.date)}
							</span>
						)}
					</div>

					{/* Standardized Stack Pills */}
					<div className="flex flex-wrap gap-1">
						{visibleTags.map((tech) => {
							const Icon = getStackIcon(tech);
							return (
								<span
									key={tech}
									className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-surface0 bg-surface0/40 text-[11px] font-mono text-subtext1 hover:text-text hover:border-surface1 transition-colors"
								>
									<Icon className="w-3 h-3 flex-shrink-0" />
									<span>{displayText(tech)}</span>
								</span>
							);
						})}
						{remainingCount > 0 && (
							<span
								className="inline-flex items-center px-2 py-0.5 rounded-full border border-surface0 bg-surface0/30 text-[10.5px] font-mono text-subtext1 hover:text-text hover:border-surface1 transition-colors"
								title={stack.slice(3).join(', ')}
							>
								+{remainingCount}
							</span>
						)}
					</div>
				</div>
			</div>
		</div>
	);
}
