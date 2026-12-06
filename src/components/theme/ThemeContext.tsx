'use client';

import type React from 'react';
import { createContext, useContext, useEffect, useState } from 'react';

export type Palette = 'latte' | 'frappe' | 'macchiato' | 'mocha';

export type PaletteMeta = {
	id: Palette;
	name: string;
	mode: 'dark' | 'light';
	mermaid: {
		background: string;
		primaryColor: string;
		primaryBorderColor: string;
		primaryTextColor: string;
		lineColor: string;
		secondaryColor: string;
		tertiaryColor: string;
	};
};

export const PALETTES: PaletteMeta[] = [
	{
		id: 'latte',
		name: 'Latte',
		mode: 'light',
		mermaid: {
			background: '#edf0f5',
			primaryColor: '#ffffff',
			primaryBorderColor: '#cbd2df',
			primaryTextColor: '#181b26',
			lineColor: '#ea580c',
			secondaryColor: '#e2e6ee',
			tertiaryColor: '#f5f6f9',
		},
	},
	{
		id: 'frappe',
		name: 'Frappe',
		mode: 'dark',
		mermaid: {
			background: '#232634',
			primaryColor: '#303446',
			primaryBorderColor: '#51576d',
			primaryTextColor: '#c6d0f5',
			lineColor: '#ef9f76',
			secondaryColor: '#414559',
			tertiaryColor: '#292c3c',
		},
	},
	{
		id: 'macchiato',
		name: 'Macchiato',
		mode: 'dark',
		mermaid: {
			background: '#181926',
			primaryColor: '#24273a',
			primaryBorderColor: '#494d64',
			primaryTextColor: '#cad3f5',
			lineColor: '#f5a97f',
			secondaryColor: '#363a4f',
			tertiaryColor: '#1e2030',
		},
	},
	{
		id: 'mocha',
		name: 'Mocha',
		mode: 'dark',
		mermaid: {
			background: '#11111b',
			primaryColor: '#1e1e2e',
			primaryBorderColor: '#45475a',
			primaryTextColor: '#cdd6f4',
			lineColor: '#fab387',
			secondaryColor: '#313244',
			tertiaryColor: '#181825',
		},
	},
];

export const PALETTE_IDS: Palette[] = PALETTES.map((p) => p.id);

export function getPaletteMeta(palette: Palette): PaletteMeta {
	return PALETTES.find((p) => p.id === palette) ?? PALETTES[3];
}

export function isLightPalette(palette: Palette): boolean {
	return getPaletteMeta(palette).mode === 'light';
}

export type AccentColor =
	| 'rosewater'
	| 'flamingo'
	| 'pink'
	| 'mauve'
	| 'red'
	| 'maroon'
	| 'peach'
	| 'yellow'
	| 'green'
	| 'teal'
	| 'sky'
	| 'sapphire'
	| 'blue'
	| 'lavender';

export const ACCENT_COLORS: { name: AccentColor; hex: string; title: string }[] = [
	{ name: 'rosewater', hex: '#f5e0dc', title: 'Rosewater' },
	{ name: 'flamingo', hex: '#f2cdcd', title: 'Flamingo' },
	{ name: 'pink', hex: '#f5c2e7', title: 'Pink' },
	{ name: 'mauve', hex: '#cba6f7', title: 'Mauve' },
	{ name: 'red', hex: '#f38ba8', title: 'Red' },
	{ name: 'maroon', hex: '#eba0ac', title: 'Maroon' },
	{ name: 'peach', hex: '#fab387', title: 'Peach' },
	{ name: 'yellow', hex: '#f9e2af', title: 'Yellow' },
	{ name: 'green', hex: '#a6e3a1', title: 'Green' },
	{ name: 'teal', hex: '#94e2d5', title: 'Teal' },
	{ name: 'sky', hex: '#89dceb', title: 'Sky' },
	{ name: 'sapphire', hex: '#74c7ec', title: 'Sapphire' },
	{ name: 'blue', hex: '#89b4fa', title: 'Blue' },
	{ name: 'lavender', hex: '#b4befe', title: 'Lavender' },
];

export type FontPreset = 'mono' | 'modern' | 'geometric' | 'editorial';

export const FONT_PRESETS: { id: FontPreset; label: string; name: string }[] = [
	{ id: 'mono', label: 'Mono', name: 'JetBrains Mono' },
	{ id: 'modern', label: 'Modern', name: 'Inter Sans' },
	{ id: 'geometric', label: 'Geometric', name: 'Space Grotesk' },
	{ id: 'editorial', label: 'Editorial', name: 'Fraunces Serif' },
];

type ThemeContextType = {
	palette: Palette;
	lastDarkPalette: Palette;
	accent: AccentColor;
	fontStyle: FontPreset;
	setPalette: (palette: Palette) => void;
	setAccent: (accent: AccentColor) => void;
	setFontStyle: (font: FontPreset) => void;
	cycleFontStyle: () => void;
};

const ThemeContext = createContext<ThemeContextType>({
	palette: 'mocha',
	lastDarkPalette: 'mocha',
	accent: 'peach',
	fontStyle: 'mono',
	setPalette: () => {},
	setAccent: () => {},
	setFontStyle: () => {},
	cycleFontStyle: () => {},
});

function applyPaletteClass(nextPalette: Palette) {
	document.documentElement.classList.remove(...PALETTE_IDS);
	document.documentElement.classList.add(nextPalette);
	document.documentElement.setAttribute(
		'data-theme-mode',
		isLightPalette(nextPalette) ? 'light' : 'dark',
	);
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
	const [palette, setPaletteState] = useState<Palette>('mocha');
	const [lastDarkPalette, setLastDarkPalette] = useState<Palette>('mocha');
	const [accent, setAccentState] = useState<AccentColor>('peach');
	const [fontStyle, setFontStyleState] = useState<FontPreset>('mono');

	useEffect(() => {
		try {
			const rawPalette = localStorage.getItem('catppuccin-palette') as Palette | null;
			const savedPalette = rawPalette && PALETTE_IDS.includes(rawPalette) ? rawPalette : null;
			const rawLastDark = localStorage.getItem('catppuccin-last-dark') as Palette | null;
			const savedLastDark =
				rawLastDark && PALETTE_IDS.includes(rawLastDark) && !isLightPalette(rawLastDark)
					? rawLastDark
					: 'mocha';
			const savedAccent = localStorage.getItem('catppuccin-accent') as AccentColor | null;
			const savedFont = (localStorage.getItem('portfolio-font') as FontPreset) || 'mono';

			const initialPalette: Palette =
				savedPalette ||
				(window.matchMedia('(prefers-color-scheme: light)').matches ? 'latte' : 'mocha');
			const initialAccent: AccentColor = savedAccent || 'peach';
			const initialFont: FontPreset = savedFont;

			setPaletteState(initialPalette);
			setLastDarkPalette(isLightPalette(initialPalette) ? savedLastDark : initialPalette);
			setAccentState(initialAccent);
			setFontStyleState(initialFont);

			applyPaletteClass(initialPalette);
			document.documentElement.setAttribute('data-accent', initialAccent);
			document.documentElement.setAttribute('data-font', initialFont);
			document.documentElement.style.setProperty(
				'--current-accent-color',
				`var(--color-${initialAccent})`,
			);
			document.documentElement.style.setProperty(
				'--current-accent-rgb',
				`var(--color-${initialAccent}-rgb)`,
			);
		} catch {
			// fallback silently
		}
	}, []);

	const setPalette = (newPalette: Palette) => {
		setPaletteState(newPalette);
		if (!isLightPalette(newPalette)) {
			setLastDarkPalette(newPalette);
		}
		try {
			localStorage.setItem('catppuccin-palette', newPalette);
			if (!isLightPalette(newPalette)) {
				localStorage.setItem('catppuccin-last-dark', newPalette);
			}
			applyPaletteClass(newPalette);
			document.documentElement.style.setProperty(
				'--current-accent-color',
				`var(--color-${accent})`,
			);
			document.documentElement.style.setProperty(
				'--current-accent-rgb',
				`var(--color-${accent}-rgb)`,
			);
		} catch {
			// ignore
		}
	};

	const setAccent = (newAccent: AccentColor) => {
		setAccentState(newAccent);
		try {
			localStorage.setItem('catppuccin-accent', newAccent);
			document.documentElement.setAttribute('data-accent', newAccent);
			document.documentElement.style.setProperty(
				'--current-accent-color',
				`var(--color-${newAccent})`,
			);
			document.documentElement.style.setProperty(
				'--current-accent-rgb',
				`var(--color-${newAccent}-rgb)`,
			);
		} catch {
			// ignore
		}
	};

	const setFontStyle = (newFont: FontPreset) => {
		setFontStyleState(newFont);
		try {
			localStorage.setItem('portfolio-font', newFont);
			document.documentElement.setAttribute('data-font', newFont);
		} catch {
			// ignore
		}
	};

	const cycleFontStyle = () => {
		const order: FontPreset[] = ['mono', 'modern', 'geometric', 'editorial'];
		const next = order[(order.indexOf(fontStyle) + 1) % order.length];
		setFontStyle(next);
	};

	return (
		<ThemeContext.Provider
			value={{
				palette,
				lastDarkPalette,
				accent,
				fontStyle,
				setPalette,
				setAccent,
				setFontStyle,
				cycleFontStyle,
			}}
		>
			{children}
		</ThemeContext.Provider>
	);
}

export function useTheme() {
	return useContext(ThemeContext);
}
