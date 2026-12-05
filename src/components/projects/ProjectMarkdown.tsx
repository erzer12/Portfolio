'use client';

import Image from 'next/image';
import type React from 'react';
import { isValidElement } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { slugifyHeading } from '@/lib/markdown';
import { MermaidBlock } from './MermaidBlock';

function extractText(children: React.ReactNode): string {
	if (typeof children === 'string') return children;
	if (typeof children === 'number') return String(children);
	if (Array.isArray(children)) return children.map(extractText).join('');
	if (isValidElement<{ children?: React.ReactNode }>(children)) {
		return extractText(children.props.children);
	}
	return '';
}

export function ProjectMarkdown({ content }: { content: string }) {
	const seenIds = new Map<string, number>();

	const makeHeadingId = (children: React.ReactNode) => {
		const raw = extractText(children);
		const base = slugifyHeading(raw);
		const count = seenIds.get(base) ?? 0;
		seenIds.set(base, count + 1);
		return count === 0 ? base : `${base}-${count}`;
	};

	return (
		<ReactMarkdown
			remarkPlugins={[remarkGfm]}
			components={{
				h1: ({ children }) => {
					const id = makeHeadingId(children);
					return (
						<h2
							id={id}
							className="scroll-mt-24 text-xl sm:text-2xl font-bold text-text font-mono mt-4 mb-4 tracking-tight block border-b border-surface0 pb-2"
						>
							{children}
						</h2>
					);
				},
				h2: ({ children }) => {
					const id = makeHeadingId(children);
					return (
						<h3
							id={id}
							className="scroll-mt-24 text-lg sm:text-xl font-bold text-accent font-mono mt-8 mb-3 tracking-tight block"
						>
							{children}
						</h3>
					);
				},
				h3: ({ children }) => {
					const id = makeHeadingId(children);
					return (
						<h4
							id={id}
							className="scroll-mt-24 text-base sm:text-lg font-bold text-text font-mono mt-6 mb-2.5 tracking-tight block"
						>
							{children}
						</h4>
					);
				},
				h4: ({ children }) => (
					<h5 className="text-sm sm:text-base font-bold text-subtext1 font-mono mt-4 mb-2 block">
						{children}
					</h5>
				),
				p: ({ children }) => (
					<p className="text-xs sm:text-sm text-subtext0 leading-relaxed font-sans mb-3.5 last:mb-0">
						{children}
					</p>
				),
				ul: ({ children }) => (
					<ul className="space-y-2 my-3 pl-5 list-disc marker:text-accent font-sans text-xs sm:text-sm text-subtext0">
						{children}
					</ul>
				),
				ol: ({ children }) => (
					<ol className="space-y-2 my-3 pl-5 list-decimal marker:text-accent font-sans text-xs sm:text-sm text-subtext0">
						{children}
					</ol>
				),
				li: ({ children }) => <li className="leading-relaxed pl-1">{children}</li>,
				strong: ({ children }) => <strong className="font-bold text-text">{children}</strong>,
				em: ({ children }) => <em className="italic text-subtext1">{children}</em>,
				code: ({ className, children }) => {
					const isBlock = Boolean(className?.includes('language-'));
					if (isBlock) {
						return <code className={className}>{children}</code>;
					}
					return (
						<code className="px-1.5 py-0.5 rounded bg-surface0 text-accent font-mono text-xs border border-surface0">
							{children}
						</code>
					);
				},
				pre: ({ children }) => {
					if (isValidElement<{ className?: string; children?: React.ReactNode }>(children)) {
						const cls = children.props.className || '';
						if (cls.includes('language-mermaid')) {
							const chart = extractText(children.props.children);
							return <MermaidBlock chart={chart} />;
						}
					}
					return (
						<pre className="p-4 rounded-xl bg-crust border border-surface0 overflow-x-auto my-4 font-mono text-xs text-text leading-relaxed">
							{children}
						</pre>
					);
				},
				blockquote: ({ children }) => (
					<blockquote className="border-l-2 border-accent pl-3.5 italic text-subtext1 my-4 bg-surface0/20 py-2 pr-3 rounded-r-lg font-sans text-xs sm:text-sm">
						{children}
					</blockquote>
				),
				a: ({ href, children }) => (
					<a
						href={href}
						target="_blank"
						rel="noopener noreferrer"
						className="text-accent underline hover:opacity-80 transition-opacity"
					>
						{children}
					</a>
				),
				img: ({ src, alt }) => {
					if (!src || typeof src !== 'string') return null;
					return (
						<span className="block my-5 rounded-xl border border-surface0 bg-crust overflow-hidden">
							<Image
								src={src}
								alt={alt || 'Project documentation visual'}
								width={1200}
								height={675}
								unoptimized
								className="w-full h-auto max-h-[520px] object-contain mx-auto"
							/>
							{alt && (
								<span className="block px-3 py-1.5 text-[11px] font-mono text-subtext1 border-t border-surface0 bg-mantle/60 text-center">
									{alt}
								</span>
							)}
						</span>
					);
				},
				table: ({ children }) => (
					<div className="my-5 overflow-x-auto rounded-xl border border-surface0">
						<table className="w-full text-left border-collapse font-sans text-xs sm:text-sm">
							{children}
						</table>
					</div>
				),
				thead: ({ children }) => (
					<thead className="bg-surface0/50 font-mono text-[11px] uppercase tracking-wider text-text border-b border-surface0">
						{children}
					</thead>
				),
				tbody: ({ children }) => <tbody className="divide-y divide-surface0">{children}</tbody>,
				tr: ({ children }) => (
					<tr className="hover:bg-surface0/20 transition-colors">{children}</tr>
				),
				th: ({ children }) => <th className="px-4 py-2.5 font-bold">{children}</th>,
				td: ({ children }) => (
					<td className="px-4 py-2.5 text-subtext0 leading-relaxed">{children}</td>
				),
				hr: () => <hr className="my-6 border-surface0" />,
			}}
		>
			{content}
		</ReactMarkdown>
	);
}
