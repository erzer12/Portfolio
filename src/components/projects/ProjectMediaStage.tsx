'use client';

import {
	ExternalLink,
	Image as ImageIcon,
	Maximize2,
	MonitorPlay,
	Terminal,
	X,
} from 'lucide-react';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { FaGithub } from 'react-icons/fa6';

type Props = {
	title: string;
	slug: string;
	previewImage: string | null;
	liveUrl?: string;
	githubUrl?: string;
};

export function ProjectMediaStage({ title, slug, previewImage, liveUrl, githubUrl }: Props) {
	const hasImage = Boolean(previewImage);
	const hasLive = Boolean(liveUrl);

	const [mode, setMode] = useState<'preview' | 'live'>(
		hasImage ? 'preview' : hasLive ? 'live' : 'preview',
	);
	const [imgFailed, setImgFailed] = useState(false);
	const [expandedOpen, setExpandedOpen] = useState(false);

	useEffect(() => {
		if (!expandedOpen) return;
		const previousOverflow = document.body.style.overflow;
		document.body.style.overflow = 'hidden';

		const onKeyDown = (e: KeyboardEvent) => {
			if (e.key === 'Escape') {
				setExpandedOpen(false);
			}
		};
		window.addEventListener('keydown', onKeyDown);

		return () => {
			document.body.style.overflow = previousOverflow;
			window.removeEventListener('keydown', onKeyDown);
		};
	}, [expandedOpen]);

	const canExpandPreview = mode === 'preview' && hasImage && !imgFailed;
	const canExpandLive = mode === 'live' && hasLive;
	const canExpand = canExpandPreview || canExpandLive;

	const displayUrl =
		mode === 'live' && liveUrl ? liveUrl : liveUrl || githubUrl || `~/projects/${slug}`;

	return (
		<>
			<div className="rounded-xl border border-surface0 bg-base shadow-lg overflow-hidden">
				{/* Browser Window Chrome */}
				<div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 border-b border-surface0 bg-crust/70">
					<div className="flex items-center gap-3 min-w-0 flex-1">
						<div className="flex items-center gap-1.5 flex-shrink-0" aria-hidden="true">
							<span className="w-2.5 h-2.5 rounded-full bg-red/80" />
							<span className="w-2.5 h-2.5 rounded-full bg-yellow/80" />
							<span className="w-2.5 h-2.5 rounded-full bg-green/80" />
						</div>

						<div className="truncate rounded-md bg-base/80 border border-surface0 px-2.5 py-1 text-[11px] font-mono text-subtext0 max-w-md flex-1">
							{displayUrl}
						</div>
					</div>

					{/* Mode Switcher Pills */}
					<div className="flex items-center gap-1.5 text-[11px] font-mono flex-shrink-0">
						{hasImage && (
							<button
								type="button"
								onClick={() => setMode('preview')}
								className={`cursor-pointer inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md font-bold transition-all ${
									mode === 'preview'
										? 'bg-accent text-accent-fg shadow-sm'
										: 'text-subtext0 hover:text-text hover:bg-surface0/60'
								}`}
							>
								<ImageIcon className="w-3 h-3" />
								<span>Preview</span>
							</button>
						)}

						{hasLive && (
							<button
								type="button"
								onClick={() => setMode('live')}
								className={`cursor-pointer inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md font-bold transition-all ${
									mode === 'live'
										? 'bg-accent text-accent-fg shadow-sm'
										: 'text-subtext0 hover:text-text hover:bg-surface0/60'
								}`}
							>
								<MonitorPlay className="w-3 h-3" />
								<span>Interactive Demo</span>
							</button>
						)}

						{canExpand && (
							<button
								type="button"
								onClick={() => setExpandedOpen(true)}
								className="cursor-pointer inline-flex items-center gap-1 px-2 py-1 rounded-md text-subtext0 hover:text-accent hover:bg-surface0/60 transition-colors"
								title={canExpandLive ? 'Expand interactive demo' : 'Expand preview'}
								aria-label={
									canExpandLive ? 'Expand interactive demo popup' : 'Expand preview image'
								}
							>
								<Maximize2 className="w-3.5 h-3.5" />
								{canExpandLive && <span className="hidden sm:inline font-bold">Expand</span>}
							</button>
						)}

						{mode === 'live' && liveUrl && (
							<a
								href={liveUrl}
								target="_blank"
								rel="noopener noreferrer"
								className="p-1.5 rounded-md text-subtext0 hover:text-accent hover:bg-surface0/60 transition-colors"
								title="Open live app in new tab"
								aria-label="Open live app in new tab"
							>
								<ExternalLink className="w-3.5 h-3.5" />
							</a>
						)}
					</div>
				</div>

				{/* Stage Viewport */}
				{mode === 'live' && liveUrl ? (
					<div className="relative bg-base">
						<div className="aspect-[16/10] w-full relative">
							<iframe
								src={liveUrl}
								title={`${title} live interactive preview`}
								className="w-full h-full border-0 bg-base"
								loading="lazy"
								sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
							/>
						</div>
						<div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-t border-surface0 bg-crust/50 text-[11px] font-mono text-subtext0">
							<span>Embedded preview — expand for full screen view or open in a new tab.</span>
							<div className="flex items-center gap-3">
								<button
									type="button"
									onClick={() => setExpandedOpen(true)}
									className="cursor-pointer text-text hover:text-accent font-bold inline-flex items-center gap-1 transition-colors"
								>
									<Maximize2 className="w-3 h-3" />
									<span>Expand Popup</span>
								</button>
								<a
									href={liveUrl}
									target="_blank"
									rel="noopener noreferrer"
									className="text-accent hover:underline font-bold inline-flex items-center gap-1"
								>
									<span>New Tab</span>
									<ExternalLink className="w-3 h-3" />
								</a>
							</div>
						</div>
					</div>
				) : previewImage && !imgFailed ? (
					<button
						type="button"
						onClick={() => setExpandedOpen(true)}
						className="group relative block w-full aspect-[16/9] bg-crust overflow-hidden cursor-zoom-in text-left"
						aria-label={`Zoom ${title} preview`}
					>
						<Image
							src={previewImage}
							alt={`${title} visual preview`}
							fill
							unoptimized
							onError={() => setImgFailed(true)}
							className="object-cover object-center transition-transform duration-300 group-hover:scale-[1.015]"
						/>
						<div className="absolute inset-0 bg-gradient-to-t from-crust/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-between p-4">
							<span className="text-[11px] font-mono px-2.5 py-1 rounded-md bg-base/90 text-text border border-surface0">
								Click to expand
							</span>
							{hasLive && (
								<span className="text-[11px] font-mono px-2.5 py-1 rounded-md bg-accent text-accent-fg font-bold">
									Interactive Demo available ↑
								</span>
							)}
						</div>
					</button>
				) : (
					<div className="aspect-[16/7] w-full bg-crust/50 flex flex-col items-center justify-center p-8 text-center space-y-3">
						<div className="w-11 h-11 rounded-xl bg-surface0/70 border border-surface0 flex items-center justify-center text-accent">
							<Terminal className="w-5 h-5" />
						</div>
						<div className="space-y-1 max-w-md">
							<div className="text-sm font-mono font-bold text-text">{title}</div>
							<p className="text-xs font-sans text-subtext0">
								No preview screenshot uploaded yet. Add a cover image in Admin or inspect the
								repository directly.
							</p>
						</div>
						<div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
							{liveUrl && (
								<button
									type="button"
									onClick={() => setMode('live')}
									className="cursor-pointer px-3.5 py-1.5 rounded-lg bg-accent text-accent-fg text-xs font-mono font-bold inline-flex items-center gap-1.5"
								>
									<MonitorPlay className="w-3.5 h-3.5" />
									<span>Load Live Preview</span>
								</button>
							)}
							{githubUrl && (
								<a
									href={githubUrl}
									target="_blank"
									rel="noopener noreferrer"
									className="px-3.5 py-1.5 rounded-lg bg-surface0 hover:bg-surface1 text-text text-xs font-mono border border-surface1 inline-flex items-center gap-1.5"
								>
									<FaGithub className="w-3.5 h-3.5" />
									<span>Open Repository</span>
								</a>
							)}
						</div>
					</div>
				)}
			</div>

			{/* Full-Screen Stage Popup (Interactive Demo or Image Lightbox) */}
			{expandedOpen && (canExpandLive || canExpandPreview) && (
				<div
					role="dialog"
					aria-modal="true"
					aria-label={
						canExpandLive ? `${title} interactive demo popup` : `${title} expanded preview`
					}
					className="fixed inset-0 z-50 bg-crust/90 backdrop-blur-sm flex items-center justify-center p-2 sm:p-5"
				>
					<button
						type="button"
						onClick={() => setExpandedOpen(false)}
						aria-label="Close popup backdrop"
						className="fixed inset-0 cursor-default"
					/>
					<div
						className={`relative z-10 flex flex-col rounded-xl border border-surface0 bg-base overflow-hidden shadow-2xl ${
							canExpandLive ? 'w-[96vw] h-[92vh]' : 'max-w-6xl w-full max-h-[90vh]'
						}`}
					>
						{/* Modal Chrome Header */}
						<div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 border-b border-surface0 bg-crust flex-shrink-0">
							<div className="flex items-center gap-3 min-w-0 flex-1">
								<div className="flex items-center gap-1.5 flex-shrink-0" aria-hidden="true">
									<span className="w-2.5 h-2.5 rounded-full bg-red/80" />
									<span className="w-2.5 h-2.5 rounded-full bg-yellow/80" />
									<span className="w-2.5 h-2.5 rounded-full bg-green/80" />
								</div>
								<span className="text-xs font-mono font-bold text-text truncate">{title}</span>
								{canExpandLive && liveUrl && (
									<span className="hidden md:inline-block truncate rounded bg-base/80 border border-surface0 px-2 py-0.5 text-[11px] font-mono text-subtext0 max-w-md">
										{liveUrl}
									</span>
								)}
							</div>

							<div className="flex items-center gap-2 font-mono text-xs flex-shrink-0">
								{canExpandLive && liveUrl && (
									<a
										href={liveUrl}
										target="_blank"
										rel="noopener noreferrer"
										className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-surface0 hover:bg-surface1 text-text hover:text-accent border border-surface0 hover:border-accent text-[11px] font-bold transition-colors"
									>
										<span>Open in New Tab</span>
										<ExternalLink className="w-3 h-3" />
									</a>
								)}
								<button
									type="button"
									onClick={() => setExpandedOpen(false)}
									className="cursor-pointer inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-subtext0 hover:text-text hover:bg-surface0 transition-colors text-[11px] font-bold"
									aria-label="Close popup"
								>
									<X className="w-4 h-4" />
									<span className="hidden sm:inline">Close</span>
								</button>
							</div>
						</div>

						{/* Modal Body */}
						{canExpandLive && liveUrl ? (
							<div className="flex-1 w-full bg-base relative min-h-0">
								<iframe
									src={liveUrl}
									title={`${title} expanded interactive demo`}
									className="w-full h-full border-0 bg-base"
									sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
								/>
							</div>
						) : (
							previewImage && (
								<div className="bg-base flex items-center justify-center flex-1 overflow-auto">
									<Image
										src={previewImage}
										alt={`${title} expanded visual preview`}
										width={1600}
										height={900}
										unoptimized
										className="w-full h-auto max-h-[82vh] object-contain"
									/>
								</div>
							)
						)}
					</div>
				</div>
			)}
		</>
	);
}
