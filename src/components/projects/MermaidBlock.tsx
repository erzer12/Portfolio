'use client';

import { Code2, Eye } from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import { getPaletteMeta, isLightPalette, useTheme } from '@/components/theme/ThemeContext';

type MermaidBlockProps = {
	chart: string;
};

export function MermaidBlock({ chart }: MermaidBlockProps) {
	const { palette, accent } = useTheme();
	const rawId = useId();
	const safeId = `mermaid-${rawId.replace(/[:]/g, '')}`;
	const [svg, setSvg] = useState<string | null>(null);
	const [error, setError] = useState<string | null>(null);
	const [showSource, setShowSource] = useState(false);

	useEffect(() => {
		let cancelled = false;

		async function renderDiagram() {
			try {
				const mermaid = (await import('mermaid')).default;
				const meta = getPaletteMeta(palette);
				const isLight = isLightPalette(palette);
				const computedAccent =
					typeof window !== 'undefined'
						? getComputedStyle(document.documentElement)
								.getPropertyValue(`--color-${accent}`)
								.trim()
						: '';

				mermaid.initialize({
					startOnLoad: false,
					theme: isLight ? 'default' : 'dark',
					securityLevel: 'strict',
					fontFamily: 'var(--font-mono), monospace',
					themeVariables: {
						...meta.mermaid,
						lineColor: computedAccent || meta.mermaid.lineColor,
					},
				});

				const { svg: renderedSvg } = await mermaid.render(safeId, chart.trim());
				if (!cancelled) {
					setSvg(renderedSvg);
					setError(null);
				}
			} catch (err) {
				if (!cancelled) {
					setError(err instanceof Error ? err.message : 'Unable to render Mermaid diagram');
					setSvg(null);
				}
			}
		}

		renderDiagram();

		return () => {
			cancelled = true;
		};
	}, [chart, palette, accent, safeId]);

	return (
		<div className="my-5 rounded-xl border border-surface0 bg-crust/80 overflow-hidden">
			<div className="flex items-center justify-between px-4 py-2 border-b border-surface0 bg-mantle/60 text-[11px] font-mono">
				<span className="text-subtext1 uppercase tracking-wider font-semibold">
					Mermaid Diagram
				</span>
				<button
					type="button"
					onClick={() => setShowSource((prev) => !prev)}
					className="inline-flex items-center gap-1.5 text-subtext0 hover:text-accent transition-colors cursor-pointer"
				>
					{showSource ? (
						<>
							<Eye className="w-3.5 h-3.5" />
							<span>View Diagram</span>
						</>
					) : (
						<>
							<Code2 className="w-3.5 h-3.5" />
							<span>View Source</span>
						</>
					)}
				</button>
			</div>

			{showSource || error ? (
				<div className="p-4 overflow-x-auto">
					{error && (
						<div className="text-[11px] font-mono text-red mb-2">
							Diagram syntax notice: {error}
						</div>
					)}
					<pre className="font-mono text-xs text-text leading-relaxed">{chart}</pre>
				</div>
			) : svg ? (
				<div
					className="p-4 sm:p-6 overflow-x-auto flex justify-center [&_svg]:max-w-full [&_svg]:h-auto"
					// biome-ignore lint/security/noDangerouslySetInnerHtml: mermaid strict SVG output
					dangerouslySetInnerHTML={{ __html: svg }}
				/>
			) : (
				<div className="p-8 text-center text-xs font-mono text-subtext0 animate-pulse">
					Rendering architecture diagram...
				</div>
			)}
		</div>
	);
}
