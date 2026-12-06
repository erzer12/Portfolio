'use client';

import { ChevronDown, Palette, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ACCENT_COLORS, getPaletteMeta, PALETTES, useTheme } from '@/components/theme/ThemeContext';

interface ThemeCustomizerProps {
	/** Match the container background so the sliding swatch ring offset blends seamlessly. */
	ringOffsetClass?: string;
}

/**
 * Interactive Catppuccin flavor and accent swatch grid matching the
 * four-flavor segmented bar and sliding-ring swatch grid design.
 */
export function ThemeCustomizer({ ringOffsetClass = 'ring-offset-base' }: ThemeCustomizerProps) {
	const { palette, accent, setPalette, setAccent } = useTheme();

	const activeAccentIndex = Math.max(
		0,
		ACCENT_COLORS.findIndex((col) => col.name === accent),
	);
	const colIdx = activeAccentIndex % 7;
	const rowIdx = Math.floor(activeAccentIndex / 7);

	return (
		<>
			{/* 4 Catppuccin Flavors Segmented Bar */}
			<div className="ring-surface0 relative mb-4 flex flex-wrap items-center justify-center gap-1 rounded-md p-1 ring-1 md:justify-start">
				{PALETTES.map((item) => {
					const isSelected = palette === item.id;
					return (
						<button
							key={item.id}
							type="button"
							onClick={() => setPalette(item.id)}
							className={`flex-1 cursor-pointer rounded-[5px] px-2 py-1 text-center text-xs font-medium transition-all duration-300 ${
								isSelected
									? 'bg-base text-text ring-accent/70 shadow-sm ring-1 ring-inset'
									: 'text-subtext1 hover:text-subtext0'
							}`}
						>
							{item.name}
						</button>
					);
				})}
			</div>

			{/* 14 Accent Color Swatches (7x2 Grid + Animated Sliding Selection Ring) */}
			<div className="relative grid grid-cols-7 gap-[var(--swatch-gap)] [--swatch-gap:0.625rem] md:[--swatch-gap:0.375rem]">
				{ACCENT_COLORS.map((col) => {
					const isSelected = accent === col.name;
					return (
						<button
							key={col.name}
							type="button"
							onClick={() => setAccent(col.name)}
							aria-label={`Select ${col.name} accent color`}
							title={col.title}
							className={`aspect-square min-h-5 w-full min-w-5 cursor-pointer rounded-md shadow-sm transition-all duration-150 ${
								isSelected ? 'scale-105' : 'opacity-80 hover:scale-110 hover:opacity-100'
							}`}
							style={{ backgroundColor: `var(--color-${col.name})` }}
						>
							<span className="sr-only">{col.name}</span>
						</button>
					);
				})}

				<div
					aria-hidden="true"
					className={`${ringOffsetClass} pointer-events-none absolute top-0 left-0 aspect-square min-h-5 min-w-5 rounded-md ring-2 ring-offset-2 transition-all duration-300 ease-out`}
					style={{
						transform: `translate(calc(${colIdx} * (100% + var(--swatch-gap))), calc(${rowIdx} * (100% + var(--swatch-gap))))`,
						width: 'calc((100% - 6 * var(--swatch-gap)) / 7)',
						color: `var(--color-${accent})`,
						['--tw-ring-color' as string]: 'currentColor',
					}}
				/>
			</div>
		</>
	);
}

/**
 * Compact header popover wrapping ThemeCustomizer for `/admin` and `/admin/login`.
 */
export function ThemeCustomizerPopover() {
	const [open, setOpen] = useState(false);
	const popoverRef = useRef<HTMLDivElement>(null);
	const { palette } = useTheme();
	const paletteMeta = getPaletteMeta(palette);

	useEffect(() => {
		if (!open) return;
		function handlePointerDown(e: PointerEvent) {
			if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
				setOpen(false);
			}
		}
		function handleKeyDown(e: KeyboardEvent) {
			if (e.key === 'Escape') setOpen(false);
		}
		document.addEventListener('pointerdown', handlePointerDown);
		window.addEventListener('keydown', handleKeyDown);
		return () => {
			document.removeEventListener('pointerdown', handlePointerDown);
			window.removeEventListener('keydown', handleKeyDown);
		};
	}, [open]);

	return (
		<div ref={popoverRef} className="relative">
			<button
				type="button"
				onClick={() => setOpen((prev) => !prev)}
				aria-expanded={open}
				aria-haspopup="dialog"
				className="inline-flex items-center gap-2 rounded-lg border border-surface0 bg-base px-2.5 sm:px-3 py-1.5 text-xs text-text hover:border-accent/50 transition-colors"
			>
				<Palette className="w-3.5 h-3.5 text-accent" />
				<span className="hidden sm:inline font-medium">{paletteMeta.name}</span>
				<span
					className="w-2.5 h-2.5 rounded-full bg-accent border border-surface1"
					aria-hidden="true"
				/>
				<ChevronDown
					className={`w-3.5 h-3.5 text-subtext0 transition-transform ${open ? 'rotate-180' : ''}`}
				/>
			</button>

			{open && (
				<div
					role="dialog"
					aria-label="Theme Customizer"
					className="absolute right-0 mt-2 w-72 rounded-xl border border-surface0 bg-mantle p-4 shadow-2xl z-50"
				>
					<div className="flex items-center justify-between border-b border-surface0 pb-2 mb-3">
						<span className="text-[11px] font-bold uppercase tracking-wider text-text">
							Theme &amp; Accent
						</span>
						<button
							type="button"
							onClick={() => setOpen(false)}
							aria-label="Close theme customizer"
							className="p-1 rounded text-subtext0 hover:text-text hover:bg-surface0"
						>
							<X className="w-3.5 h-3.5" />
						</button>
					</div>
					<ThemeCustomizer ringOffsetClass="ring-offset-mantle" />
				</div>
			)}
		</div>
	);
}
