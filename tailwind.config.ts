import type { Config } from 'tailwindcss';

const alphaColor = (varName: string) => `rgb(var(${varName}) / <alpha-value>)`;

/**
 * NOTE: `base` is intentionally omitted from `theme.extend.colors` so Tailwind
 * does NOT emit `.text-base` / `.sm:text-base` color utilities that collide with
 * Tailwind's `fontSize.base` (1rem) and paint text the same color as the page background.
 * Instead, `base` is registered only on background, border, gradient, ring, divide,
 * outline, shadow, fill, and stroke utilities below.
 */
const baseSurfaceToken = {
	base: alphaColor('--color-base-rgb'),
};

const config: Config = {
	content: ['./src/**/*.{ts,tsx}'],
	darkMode: 'class',
	theme: {
		extend: {
			colors: {
				mantle: alphaColor('--color-mantle-rgb'),
				crust: alphaColor('--color-crust-rgb'),
				surface0: alphaColor('--color-surface0-rgb'),
				surface1: alphaColor('--color-surface1-rgb'),
				surface2: alphaColor('--color-surface2-rgb'),
				overlay0: alphaColor('--color-overlay0-rgb'),
				overlay1: alphaColor('--color-overlay1-rgb'),
				overlay2: alphaColor('--color-overlay2-rgb'),
				text: alphaColor('--color-text-rgb'),
				subtext0: alphaColor('--color-subtext0-rgb'),
				subtext1: alphaColor('--color-subtext1-rgb'),
				accent: alphaColor('--current-accent-rgb'),
				'accent-fg': alphaColor('--accent-fg-rgb'),

				// Catppuccin pastel palette tokens
				rosewater: alphaColor('--color-rosewater-rgb'),
				flamingo: alphaColor('--color-flamingo-rgb'),
				pink: alphaColor('--color-pink-rgb'),
				mauve: alphaColor('--color-mauve-rgb'),
				red: alphaColor('--color-red-rgb'),
				maroon: alphaColor('--color-maroon-rgb'),
				peach: alphaColor('--color-peach-rgb'),
				yellow: alphaColor('--color-yellow-rgb'),
				green: alphaColor('--color-green-rgb'),
				teal: alphaColor('--color-teal-rgb'),
				sky: alphaColor('--color-sky-rgb'),
				sapphire: alphaColor('--color-sapphire-rgb'),
				blue: alphaColor('--color-blue-rgb'),
				lavender: alphaColor('--color-lavender-rgb'),
			},
			backgroundColor: baseSurfaceToken,
			borderColor: baseSurfaceToken,
			gradientColorStops: baseSurfaceToken,
			ringColor: baseSurfaceToken,
			ringOffsetColor: baseSurfaceToken,
			divideColor: baseSurfaceToken,
			outlineColor: baseSurfaceToken,
			shadowColor: baseSurfaceToken,
			fill: baseSurfaceToken,
			stroke: baseSurfaceToken,
			fontFamily: {
				mono: [
					'var(--font-jetbrains-mono)',
					'JetBrains Mono',
					'Menlo',
					'Monaco',
					'Consolas',
					'monospace',
				],
				sans: ['var(--font-inter)', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
				serif: [
					'var(--font-instrument-serif)',
					'var(--font-serif)',
					'Instrument Serif',
					'Georgia',
					'serif',
				],
				grotesk: [
					'var(--font-jetbrains-mono)',
					'JetBrains Mono',
					'var(--font-grotesk)',
					'monospace',
				],
				inter: ['var(--font-inter)', 'Inter', 'system-ui', 'sans-serif'],
			},
		},
	},
	plugins: [],
};

export default config;
