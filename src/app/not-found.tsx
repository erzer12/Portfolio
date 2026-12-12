import { ArrowLeft, FolderGit2, Home, Mail, SearchX } from 'lucide-react';
import Link from 'next/link';

export default function NotFound() {
	return (
		<main className="min-h-screen flex items-center justify-center bg-base text-text px-6 py-16 font-mono selection:bg-surface1 selection:text-accent">
			<div className="w-full max-w-lg rounded-2xl border border-surface0 bg-mantle/80 p-8 sm:p-10 shadow-xl space-y-6 text-center">
				<div className="mx-auto w-14 h-14 rounded-2xl border border-accent/30 bg-accent/10 flex items-center justify-center text-accent">
					<SearchX className="w-7 h-7" />
				</div>

				<div className="space-y-2">
					<span className="inline-block rounded-full border border-surface1 bg-surface0 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-accent">
						Error 404 · Route Not Found
					</span>
					<h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-text">
						This page could not be found
					</h1>
					<p className="text-sm font-sans text-subtext0 leading-relaxed">
						The route you requested does not exist, may have been moved, or is no longer available.
					</p>
				</div>

				<div className="pt-2 flex flex-wrap items-center justify-center gap-3">
					<Link
						href="/"
						className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-accent-fg hover:brightness-110 transition-all"
					>
						<Home className="w-4 h-4" />
						<span>Back to Home</span>
					</Link>
					<Link
						href="/projects"
						className="inline-flex items-center gap-2 rounded-xl border border-surface1 bg-base px-4 py-2.5 text-xs font-semibold text-text hover:border-accent hover:text-accent transition-colors"
					>
						<FolderGit2 className="w-4 h-4" />
						<span>Projects</span>
					</Link>
					<Link
						href="/contact"
						className="inline-flex items-center gap-2 rounded-xl border border-surface1 bg-base px-4 py-2.5 text-xs font-semibold text-text hover:border-accent hover:text-accent transition-colors"
					>
						<Mail className="w-4 h-4" />
						<span>Contact</span>
					</Link>
				</div>

				<div className="pt-2 border-t border-surface0">
					<Link
						href="/"
						className="inline-flex items-center gap-1.5 text-xs text-subtext0 hover:text-accent transition-colors"
					>
						<ArrowLeft className="w-3.5 h-3.5" />
						<span>Return to portfolio index</span>
					</Link>
				</div>
			</div>
		</main>
	);
}
