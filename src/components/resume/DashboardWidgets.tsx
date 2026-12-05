'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { ThemeCustomizer } from '@/components/theme/ThemeCustomizer';
import type { Commit } from '@/lib/github';
import { GitHubContributionGraph } from './GitHubContributionGraph';
import { RecentCommits } from './RecentCommits';

const LocationMapWidget = dynamic(
	() => import('./LocationMapWidget').then((mod) => mod.LocationMapWidget),
	{
		ssr: false,
		loading: () => (
			<div className="border-surface0 bg-base rounded-xl border p-4 shadow-lg flex flex-col justify-between min-h-[220px] h-full animate-pulse">
				<div className="h-4 w-36 bg-surface0 rounded mb-3" />
				<div className="bg-surface0/60 flex-1 min-h-[140px] rounded-lg" />
				<div className="mt-3 flex items-center justify-between">
					<div className="h-3 w-20 bg-surface0 rounded" />
					<div className="h-3 w-16 bg-surface0 rounded" />
				</div>
			</div>
		),
	},
);

type DashboardWidgetsProps = {
	username?: string;
	initialCommits?: Commit[];
};

export function DashboardWidgets({ username = 'erzer12', initialCommits }: DashboardWidgetsProps) {
	return (
		<section className="space-y-5 pt-4 pb-2" aria-label="Developer Dashboard Widgets">
			<h2 className="sr-only">Developer Highlights & Dashboard</h2>

			{/* Top Row: 3 Equal Dashboard Cards */}
			<div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
				{/* Card 1: Theme & Accent Customizer Tile */}
				<div className="border-surface0 bg-base rounded-xl border p-4 shadow-lg flex flex-col justify-between h-full">
					<div>
						<h3 className="text-text mb-4 flex items-center gap-2 text-sm font-semibold">
							<svg
								xmlns="http://www.w3.org/2000/svg"
								width="16"
								height="16"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								strokeWidth="2"
								strokeLinecap="round"
								strokeLinejoin="round"
								className="text-accent"
								aria-hidden="true"
							>
								<title>Palette Icon</title>
								<path d="M12 21a9 9 0 0 1 0 -18c4.97 0 9 3.582 9 8c0 1.06 -.474 2.078 -1.318 2.828c-.844 .75 -1.989 1.172 -3.182 1.172h-2.5a2 2 0 0 0 -1 3.75a1.3 1.3 0 0 1 -1 2.25" />
								<path d="M7.5 10.5a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" />
								<path d="M11.5 7.5a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" />
								<path d="M15.5 10.5a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" />
							</svg>
							<span>Theme</span>
						</h3>

						<ThemeCustomizer ringOffsetClass="ring-offset-base" />
					</div>
				</div>

				{/* Card 2: Interactive Kerala Leaflet Map with Live IST Clock */}
				<LocationMapWidget />

				{/* Card 3: "Let's Connect" Quick Action Tile */}
				<div className="border-surface0 bg-base rounded-xl border p-4 shadow-lg flex flex-col justify-between h-full">
					<div>
						<h3 className="text-text mb-3 flex items-center gap-2 text-sm font-semibold">
							<svg
								xmlns="http://www.w3.org/2000/svg"
								width="16"
								height="16"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								strokeWidth="2"
								strokeLinecap="round"
								strokeLinejoin="round"
								className="text-accent"
								aria-hidden="true"
							>
								<title>Chat Icon</title>
								<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
							</svg>
							<span>Let&apos;s Connect</span>
						</h3>
						<p className="text-sm text-subtext0 leading-relaxed font-sans">
							Always open to discussing software projects, internship opportunities, or interesting
							engineering challenges.
						</p>
					</div>

					<div className="mt-4">
						<Link
							href="/contact"
							className="inline-flex w-full items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-surface0 hover:bg-surface1 text-accent font-mono text-xs font-semibold border border-surface0 hover:border-accent transition-all group"
						>
							<span>Get in Touch</span>
							<span className="transition-transform group-hover:translate-x-0.5">→</span>
						</Link>
					</div>
				</div>
			</div>

			{/* Bottom Row: 2 Wide Activity & Contribution Cards */}
			<div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
				{/* Widget Left: Recent Commits & Languages */}
				<div className="min-w-0 h-full">
					<RecentCommits username={username} initialCommits={initialCommits} />
				</div>

				{/* Widget Right: Real Live GitHub Contribution Graph */}
				<div className="min-w-0 h-full">
					<GitHubContributionGraph username={username} />
				</div>
			</div>
		</section>
	);
}
