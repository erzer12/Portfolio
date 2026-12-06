'use client';

import {
	closestCenter,
	DndContext,
	type DragEndEvent,
	KeyboardSensor,
	PointerSensor,
	useSensor,
	useSensors,
} from '@dnd-kit/core';
import {
	arrayMove,
	SortableContext,
	sortableKeyboardCoordinates,
	useSortable,
	verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
	ExternalLink,
	Eye,
	GripVertical,
	Maximize2,
	Monitor,
	Search,
	Smartphone,
	X,
} from 'lucide-react';
import Link from 'next/link';
import type React from 'react';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTheme } from '@/components/theme/ThemeContext';

export function AdminCard({
	children,
	className = '',
	style,
}: {
	children: React.ReactNode;
	className?: string;
	style?: React.CSSProperties;
}) {
	return (
		<div
			style={style}
			className={`rounded-xl border border-surface0 bg-base p-5 sm:p-6 shadow-lg ${className}`}
		>
			{children}
		</div>
	);
}

export function AdminField({
	id,
	label,
	hint,
	children,
}: {
	id?: string;
	label: string;
	hint?: string;
	children: React.ReactNode;
}) {
	return (
		<div className="space-y-1.5 text-left">
			<div className="flex items-center justify-between gap-2">
				<label
					htmlFor={id}
					className="block text-[11px] font-bold uppercase tracking-wider text-subtext0"
				>
					{label}
				</label>
				{hint && <span className="text-[10.5px] font-sans text-subtext1">{hint}</span>}
			</div>
			{children}
		</div>
	);
}

export function AdminSectionToolbar({
	icon,
	title,
	count,
	liveHref,
	liveLabel = 'View Live',
	searchValue,
	onSearchChange,
	searchPlaceholder = 'Filter items...',
	actions,
}: {
	icon: React.ReactNode;
	title: string;
	count?: number;
	liveHref?: string;
	liveLabel?: string;
	searchValue?: string;
	onSearchChange?: (val: string) => void;
	searchPlaceholder?: string;
	actions?: React.ReactNode;
}) {
	return (
		<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-surface0 pb-4">
			<div className="flex flex-wrap items-center gap-2.5">
				<span className="text-accent">{icon}</span>
				<h3 className="text-xs font-bold uppercase tracking-wider text-text">{title}</h3>
				{typeof count === 'number' && (
					<span className="rounded-md bg-surface0 px-2 py-0.5 text-[10px] font-mono text-subtext0 border border-surface0">
						{count}
					</span>
				)}
				{liveHref && (
					<Link
						href={liveHref}
						target="_blank"
						className="inline-flex items-center gap-1 rounded-md border border-surface0 bg-mantle px-2 py-0.5 text-[10.5px] font-mono text-subtext0 hover:border-accent hover:text-accent transition-colors"
					>
						<span>{liveLabel}</span>
						<ExternalLink className="w-3 h-3" />
					</Link>
				)}
			</div>

			<div className="flex flex-wrap items-center gap-2.5">
				{onSearchChange && (
					<div className="relative w-full sm:w-52">
						<Search className="w-3.5 h-3.5 text-subtext1 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
						<input
							type="search"
							value={searchValue ?? ''}
							onChange={(e) => onSearchChange(e.target.value)}
							placeholder={searchPlaceholder}
							className="w-full rounded-lg border border-surface0 bg-mantle pl-8 pr-7 py-1.5 text-xs font-mono text-text placeholder:text-subtext1/70 focus:outline-none focus:border-accent"
						/>
						{searchValue && (
							<button
								type="button"
								onClick={() => onSearchChange('')}
								className="cursor-pointer absolute right-2 top-1/2 -translate-y-1/2 text-subtext1 hover:text-text"
								aria-label="Clear search"
							>
								<X className="w-3 h-3" />
							</button>
						)}
					</div>
				)}
				{actions}
			</div>
		</div>
	);
}

const VIRTUAL_DESKTOP_WIDTH = 1040;

function ScaledDesktopStage({
	children,
	allowScaling = true,
	onScaleChange,
}: {
	children: React.ReactNode;
	allowScaling?: boolean;
	onScaleChange?: (pct: number) => void;
}) {
	const outerRef = useRef<HTMLDivElement>(null);
	const contentRef = useRef<HTMLDivElement>(null);
	const [scale, setScale] = useState(1);
	const [contentHeight, setContentHeight] = useState<number | null>(null);

	useEffect(() => {
		const outerEl = outerRef.current;
		const contentEl = contentRef.current;
		if (!outerEl || !contentEl) return;

		const measure = () => {
			const available = outerEl.clientWidth;
			const nextScale =
				allowScaling && available > 0 && available < VIRTUAL_DESKTOP_WIDTH
					? Math.max(0.32, available / VIRTUAL_DESKTOP_WIDTH)
					: 1;
			setScale(nextScale);
			onScaleChange?.(Math.round(nextScale * 100));
			setContentHeight(contentEl.offsetHeight);
		};

		measure();
		const observer = new ResizeObserver(measure);
		observer.observe(outerEl);
		observer.observe(contentEl);
		return () => observer.disconnect();
	}, [allowScaling, onScaleChange]);

	const isScaled = scale < 0.999;

	return (
		<div
			ref={outerRef}
			className="w-full overflow-hidden"
			style={{
				height: isScaled && contentHeight ? `${Math.ceil(contentHeight * scale)}px` : undefined,
			}}
		>
			<div
				ref={contentRef}
				style={{
					width: isScaled ? `${VIRTUAL_DESKTOP_WIDTH}px` : '100%',
					transform: isScaled ? `scale(${scale})` : undefined,
					transformOrigin: 'top left',
				}}
			>
				{children}
			</div>
		</div>
	);
}

function IsolatedMobileStage({ title, children }: { title: string; children: React.ReactNode }) {
	const iframeRef = useRef<HTMLIFrameElement>(null);
	const [mountNode, setMountNode] = useState<HTMLElement | null>(null);
	const [height, setHeight] = useState(520);
	const { palette, accent, fontStyle } = useTheme();

	useEffect(() => {
		const iframe = iframeRef.current;
		if (!iframe) return;

		const syncIframeDoc = () => {
			const doc = iframe.contentDocument;
			if (!doc) return;

			// Copy stylesheet & inline font/style tags once
			if (!doc.head.dataset.syncedStyles) {
				doc.head.innerHTML = '';
				const styleNodes = document.head.querySelectorAll('link[rel="stylesheet"], style');
				for (const node of styleNodes) {
					doc.head.appendChild(node.cloneNode(true));
				}
				doc.head.dataset.syncedStyles = 'true';
			}

			// Mirror html classes & theme attributes (palette, accent, font vars)
			doc.documentElement.className = document.documentElement.className;
			doc.documentElement.classList.remove('latte', 'frappe', 'macchiato', 'mocha');
			doc.documentElement.classList.add(palette);
			doc.documentElement.setAttribute('data-theme-mode', palette === 'latte' ? 'light' : 'dark');
			doc.documentElement.setAttribute('data-accent', accent);
			doc.documentElement.setAttribute('data-font', fontStyle);
			doc.documentElement.style.setProperty('--current-accent-color', `var(--color-${accent})`);
			doc.documentElement.style.setProperty('--current-accent-rgb', `var(--color-${accent}-rgb)`);

			doc.body.className = 'bg-base text-text font-mono min-h-0 m-0 p-4 overflow-x-hidden';

			let root = doc.getElementById('preview-portal-root');
			if (!root) {
				root = doc.createElement('div');
				root.id = 'preview-portal-root';
				doc.body.appendChild(root);
			}
			setMountNode(root);
		};

		syncIframeDoc();
		iframe.addEventListener('load', syncIframeDoc);
		return () => iframe.removeEventListener('load', syncIframeDoc);
	}, [palette, accent, fontStyle]);

	useEffect(() => {
		if (!mountNode) return;
		const updateHeight = () => {
			const bodyH = mountNode.scrollHeight + 36;
			setHeight(Math.min(720, Math.max(420, bodyH)));
		};
		updateHeight();
		const observer = new ResizeObserver(updateHeight);
		observer.observe(mountNode);
		return () => observer.disconnect();
	}, [mountNode]);

	return (
		<div className="mx-auto w-full max-w-[391px] rounded-2xl border-2 border-surface1 bg-crust p-1.5 shadow-xl">
			<div className="flex items-center justify-center gap-1.5 pb-1.5">
				<span className="h-1 w-10 rounded-full bg-surface1" aria-hidden="true" />
			</div>
			<iframe
				ref={iframeRef}
				title={`${title} (Mobile 375px)`}
				src="about:blank"
				className="w-full max-w-[375px] rounded-xl bg-base border border-surface0 block mx-auto"
				style={{ height: `${height}px` }}
			/>
			{mountNode ? createPortal(children, mountNode) : null}
		</div>
	);
}

/**
 * Framed preview container mirroring how components actually appear on the live portfolio,
 * with a 1040px auto-scaled Desktop stage, isolated 375px Mobile iframe, and 1:1 Expand modal.
 */
export function LivePreviewFrame({
	title = 'Live Public View',
	routeBadge,
	children,
}: {
	title?: string;
	routeBadge?: string;
	children: React.ReactNode;
}) {
	const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
	const [expanded, setExpanded] = useState(false);
	const [scalePct, setScalePct] = useState(100);

	useEffect(() => {
		if (!expanded) return;
		const onKeyDown = (e: KeyboardEvent) => {
			if (e.key === 'Escape') setExpanded(false);
		};
		window.addEventListener('keydown', onKeyDown);
		return () => window.removeEventListener('keydown', onKeyDown);
	}, [expanded]);

	const controlsBar = (
		<div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-surface0 bg-crust">
			<div className="flex items-center gap-2 text-xs font-mono min-w-0">
				<Eye className="w-3.5 h-3.5 text-accent shrink-0" />
				<span className="font-bold text-text truncate">{title}</span>
				{routeBadge && (
					<span className="rounded bg-surface0 px-2 py-0.5 text-[10px] text-accent border border-surface0 shrink-0">
						{routeBadge}
					</span>
				)}
			</div>

			<div className="flex items-center gap-1.5 shrink-0">
				<div className="flex items-center gap-1 rounded-lg border border-surface0 bg-base p-0.5 text-[10px] font-mono">
					<button
						type="button"
						onClick={() => setViewport('desktop')}
						className={`cursor-pointer inline-flex items-center gap-1 rounded px-2 py-1 transition-colors ${
							viewport === 'desktop' ? 'bg-surface0 text-accent font-bold' : 'text-subtext0'
						}`}
					>
						<Monitor className="w-3 h-3" />
						<span>Desktop</span>
						{!expanded && viewport === 'desktop' && scalePct < 100 && (
							<span className="text-[9px] text-subtext0 font-normal">({scalePct}%)</span>
						)}
					</button>
					<button
						type="button"
						onClick={() => setViewport('mobile')}
						className={`cursor-pointer inline-flex items-center gap-1 rounded px-2 py-1 transition-colors ${
							viewport === 'mobile' ? 'bg-surface0 text-accent font-bold' : 'text-subtext0'
						}`}
					>
						<Smartphone className="w-3 h-3" />
						<span>Mobile</span>
					</button>
				</div>

				<button
					type="button"
					onClick={() => setExpanded((prev) => !prev)}
					title={expanded ? 'Close full preview' : 'Expand to 1:1 full preview'}
					aria-label={expanded ? 'Close full preview' : 'Expand to 1:1 full preview'}
					className="cursor-pointer inline-flex items-center gap-1 rounded-lg border border-surface0 bg-base px-2 py-1 text-[10px] font-mono text-subtext1 hover:border-accent/60 hover:text-accent transition-colors"
				>
					{expanded ? <X className="w-3 h-3" /> : <Maximize2 className="w-3 h-3" />}
					<span className="hidden sm:inline">{expanded ? 'Close' : 'Expand'}</span>
				</button>
			</div>
		</div>
	);

	return (
		<>
			<div className="rounded-xl border border-surface0 bg-mantle overflow-hidden shadow-lg">
				{controlsBar}

				<div className="p-4 sm:p-5 bg-base/70">
					{viewport === 'mobile' ? (
						<IsolatedMobileStage title={title}>{children}</IsolatedMobileStage>
					) : (
						<ScaledDesktopStage allowScaling={true} onScaleChange={setScalePct}>
							{children}
						</ScaledDesktopStage>
					)}
				</div>
			</div>

			{expanded && typeof document !== 'undefined'
				? createPortal(
						<div
							role="dialog"
							aria-modal="true"
							aria-label={`${title} Full Preview`}
							className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
						>
							<button
								type="button"
								aria-label="Close full preview backdrop"
								onClick={() => setExpanded(false)}
								className="fixed inset-0 bg-crust/85 backdrop-blur-sm cursor-default"
							/>
							<div className="relative z-10 w-full max-w-6xl max-h-[90vh] flex flex-col rounded-2xl border border-surface0 bg-mantle shadow-2xl overflow-hidden">
								{controlsBar}
								<div className="flex-1 overflow-y-auto p-5 sm:p-8 bg-base">
									{viewport === 'mobile' ? (
										<IsolatedMobileStage title={`${title} Expanded`}>
											{children}
										</IsolatedMobileStage>
									) : (
										<ScaledDesktopStage allowScaling={false}>{children}</ScaledDesktopStage>
									)}
								</div>
							</div>
						</div>,
						document.body,
					)
				: null}
		</>
	);
}

export function SortableRowWrapper({
	id,
	children,
}: {
	id: string;
	children: (dragHandleProps: {
		attributes: ReturnType<typeof useSortable>['attributes'];
		listeners: ReturnType<typeof useSortable>['listeners'];
	}) => React.ReactNode;
}) {
	const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id });
	const style = { transform: CSS.Transform.toString(transform), transition };

	return (
		<div
			ref={setNodeRef}
			style={style}
			className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-surface0 bg-base p-4 hover:border-surface1 transition-all group shadow-sm"
		>
			{children({ attributes, listeners })}
		</div>
	);
}

export function DragHandle({
	attributes,
	listeners,
}: {
	attributes: ReturnType<typeof useSortable>['attributes'];
	listeners: ReturnType<typeof useSortable>['listeners'];
}) {
	return (
		<div
			{...attributes}
			{...listeners}
			className="cursor-grab text-subtext0 hover:text-accent group-hover:text-accent active:cursor-grabbing p-1 -ml-1 rounded transition-colors shrink-0"
			title="Drag to reorder"
		>
			<GripVertical className="w-4 h-4" />
		</div>
	);
}

export function SortableEntityList<T extends { id: string }>({
	items,
	onReorder,
	renderItem,
	emptyText = 'No items yet.',
}: {
	items: T[];
	onReorder: (nextItems: T[]) => void;
	renderItem: (item: T, index: number) => React.ReactNode;
	emptyText?: string;
}) {
	const sensors = useSensors(
		useSensor(PointerSensor),
		useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
	);

	function handleDragEnd(event: DragEndEvent) {
		const { active, over } = event;
		if (over && active.id !== over.id) {
			const oldIndex = items.findIndex((item) => item.id === active.id);
			const newIndex = items.findIndex((item) => item.id === over.id);
			if (oldIndex !== -1 && newIndex !== -1) {
				onReorder(arrayMove(items, oldIndex, newIndex));
			}
		}
	}

	if (items.length === 0) {
		return (
			<div className="text-center p-8 rounded-xl border border-dashed border-surface0 bg-mantle/40 text-subtext0 text-xs">
				{emptyText}
			</div>
		);
	}

	return (
		<DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
			<SortableContext items={items.map((item) => item.id)} strategy={verticalListSortingStrategy}>
				<div className="space-y-2.5">{items.map((item, idx) => renderItem(item, idx))}</div>
			</SortableContext>
		</DndContext>
	);
}
