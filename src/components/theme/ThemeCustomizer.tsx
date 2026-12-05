'use client';

import { ACCENT_COLORS, PALETTES, useTheme } from '@/components/theme/ThemeContext';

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
