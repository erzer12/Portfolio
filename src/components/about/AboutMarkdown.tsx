import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

type Props = {
	content: string;
	className?: string;
};

/**
 * Renders editorial bio and section narrative markdown for /about, mapping internal
 * paths to Next.js Links and external URLs to new tabs with accent styling.
 */
export function AboutMarkdown({ content, className = '' }: Props) {
	return (
		<div className={`space-y-4 ${className}`}>
			<ReactMarkdown
				remarkPlugins={[remarkGfm]}
				components={{
					p: ({ children }) => (
						<p className="text-subtext0 font-sans text-base leading-relaxed">{children}</p>
					),
					strong: ({ children }) => <strong className="font-semibold text-text">{children}</strong>,
					em: ({ children }) => <em className="italic text-subtext1">{children}</em>,
					ul: ({ children }) => (
						<ul className="space-y-1.5 pl-5 list-disc marker:text-accent font-sans text-sm sm:text-base text-subtext0">
							{children}
						</ul>
					),
					ol: ({ children }) => (
						<ol className="space-y-1.5 pl-5 list-decimal marker:text-accent font-sans text-sm sm:text-base text-subtext0">
							{children}
						</ol>
					),
					li: ({ children }) => <li className="leading-relaxed pl-1">{children}</li>,
					code: ({ children }) => (
						<code className="px-1.5 py-0.5 rounded bg-surface0 text-accent font-mono text-xs border border-surface0">
							{children}
						</code>
					),
					a: ({ href, children }) => {
						const targetHref = href || '#';
						if (targetHref.startsWith('/') || targetHref.startsWith('#')) {
							return (
								<Link
									href={targetHref}
									className="text-accent underline underline-offset-4 hover:opacity-80 transition-opacity"
								>
									{children}
								</Link>
							);
						}
						return (
							<a
								href={targetHref}
								target="_blank"
								rel="noopener noreferrer"
								className="text-accent underline underline-offset-4 hover:opacity-80 transition-opacity"
							>
								{children}
							</a>
						);
					},
				}}
			>
				{content}
			</ReactMarkdown>
		</div>
	);
}
