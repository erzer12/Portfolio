'use client';

import { Moon, Sun } from 'lucide-react';
import { getPaletteMeta, isLightPalette, useTheme } from '@/components/theme/ThemeContext';

export function ThemeToggle({
	className = '',
	showLabel = true,
}: {
	className?: string;
	showLabel?: boolean;
}) {
	const { palette, lastDarkPalette, setPalette } = useTheme();

	const isLight = isLightPalette(palette);
	const targetDark = isLight ? lastDarkPalette : palette;

	const handleToggle = () => {
		setPalette(isLight ? targetDark : 'latte');
	};

	return (
		<button
			type="button"
			onClick={handleToggle}
			className={`inline-flex items-center gap-1.5 rounded-xl border border-surface0 bg-surface0/50 px-2.5 py-1.5 text-xs font-semibold text-text hover:border-accent hover:text-accent transition-all shadow-sm ${className}`}
			title={
				isLight
					? `Switch to Dark Mode (${getPaletteMeta(targetDark).name})`
					: 'Switch to Light Mode (Latte)'
			}
			aria-label={isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
		>
			{!isLight ? (
				<Sun className="h-3.5 w-3.5 text-yellow animate-in fade-in zoom-in-75 duration-200" />
			) : (
				<Moon className="h-3.5 w-3.5 text-accent animate-in fade-in zoom-in-75 duration-200" />
			)}
			{showLabel && (
				<span className="font-mono text-[11px] font-medium">{!isLight ? 'Light' : 'Dark'}</span>
			)}
		</button>
	);
}
