'use client';

import {
	ArrowRight,
	Briefcase,
	ExternalLink,
	FileText,
	FolderGit2,
	Inbox,
	Link2,
	Share2,
	Sparkles,
	UserCheck,
} from 'lucide-react';
import Link from 'next/link';
import { resolveAboutContent } from '@/lib/about';
import { DEFAULT_PROFILE } from '@/lib/defaults';
import { resolveSocialLinks } from '@/lib/socials';
import type { ContactMessage, Experience, FooterLink, Profile, Project, Skill } from '@/types';
import { AdminCard } from './shared/AdminPrimitives';

type OverviewProps = {
	profile: Profile | null;
	projects: Project[];
	experience: Experience[];
	skills: Skill[];
	footerLinks: FooterLink[];
	messages: ContactMessage[];
	onNavigateTab: (tab: string) => void;
};

export function OverviewTab({
	profile,
	projects,
	experience,
	skills,
	footerLinks,
	messages,
	onNavigateTab,
}: OverviewProps) {
	const featuredProjects = projects.filter((p) => p.featured);
	const homeSlots = featuredProjects.slice(0, 2);
	const docsCount = projects.filter((p) => Boolean(p.long_description?.trim())).length;
	const unreadCount = messages.filter((m) => !m.read).length;
	const socialCount = resolveSocialLinks(profile, footerLinks).length;
	const about = resolveAboutContent(profile);

	const statusText =
		profile?.social?.availability_status?.trim() || DEFAULT_PROFILE.availabilityStatus;

	const stats = [
		{
			label: 'Projects & Docs',
			value: `${projects.length}`,
			sub: `${homeSlots.length}/2 Home slots • ${docsCount} custom docs`,
			icon: FolderGit2,
			tab: 'Projects',
		},
		{
			label: 'Experience & Skills',
			value: `${experience.length}`,
			sub: `${experience.length} roles • ${skills.length} skill groups`,
			icon: Briefcase,
			tab: 'Career',
		},
		{
			label: 'Contact Inbox',
			value: `${messages.length}`,
			sub: unreadCount > 0 ? `${unreadCount} unread message(s)` : 'All messages read',
			icon: Inbox,
			tab: 'Messages',
			highlight: unreadCount > 0,
		},
		{
			label: 'Social & Drawer Links',
			value: `${socialCount}`,
			sub: `${about.sections.length} custom /about sections`,
			icon: Link2,
			tab: 'Socials',
		},
	];

	const routeDirectory = [
		{
			route: '/',
			name: 'Homepage Showcase',
			sources: `Hero (${profile?.name || DEFAULT_PROFILE.name}), ${profile?.social?.affiliations?.length ?? 1} Affiliations, Top 2 Featured Projects`,
			tab: 'Profile',
			tabLabel: 'Edit Hero & Identity',
		},
		{
			route: '/about',
			name: 'About Me Page',
			sources: `${about.heading} • Portrait ${about.avatar_url ? 'set' : 'initials fallback'} • ${about.sections.length} gallery section(s)`,
			tab: 'About',
			tabLabel: 'Edit About Page',
		},
		{
			route: '/projects',
			name: 'Projects Catalog & Detail Pages',
			sources: `${projects.length} project(s) (${featuredProjects.length} featured)`,
			tab: 'Projects',
			tabLabel: 'Open Projects Studio',
		},
		{
			route: '/experience',
			name: 'Experience Timeline & Skills',
			sources: `${experience.length} experience roles • ${skills.length} skill groups`,
			tab: 'Career',
			tabLabel: 'Manage Experience & Skills',
		},
		{
			route: '/socials',
			name: 'Socials Hub & Nav Drawer Links',
			sources: `${socialCount} live platform cards synced from Socials & CMS links`,
			tab: 'Socials',
			tabLabel: 'Manage Socials',
		},
		{
			route: '/contact',
			name: 'Contact & Availability',
			sources: `${unreadCount} unread message(s) • Availability: "${statusText}"`,
			tab: 'Messages',
			tabLabel: 'Open Inbox',
		},
	];

	return (
		<div className="space-y-6 font-mono">
			{/* Top Metric Cards */}
			<div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
				{stats.map((stat) => {
					const Icon = stat.icon;
					return (
						<button
							key={stat.label}
							type="button"
							onClick={() => onNavigateTab(stat.tab)}
							className="cursor-pointer text-left rounded-xl border border-surface0 bg-base p-5 shadow-lg hover:border-accent transition-all group space-y-3"
						>
							<div className="flex items-center justify-between">
								<span className="text-[11px] font-bold uppercase tracking-wider text-subtext0 group-hover:text-accent transition-colors">
									{stat.label}
								</span>
								<div
									className={`w-8 h-8 rounded-lg flex items-center justify-center border border-surface0 ${
										stat.highlight ? 'bg-accent/15 text-accent' : 'bg-surface0 text-accent'
									}`}
								>
									<Icon className="w-4 h-4" />
								</div>
							</div>
							<div className="text-2xl font-bold text-text">{stat.value}</div>
							<div className="text-[11px] font-sans text-subtext0 leading-snug">{stat.sub}</div>
						</button>
					);
				})}
			</div>

			{/* Active Hero & Quick Actions */}
			<div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
				<AdminCard className="space-y-4">
					<div className="flex items-center justify-between border-b border-surface0 pb-3">
						<div className="flex items-center gap-2">
							<UserCheck className="w-4 h-4 text-accent" />
							<h3 className="text-xs font-bold uppercase tracking-wider text-text">
								Live Homepage Status (/)
							</h3>
						</div>
						<button
							type="button"
							onClick={() => onNavigateTab('Profile')}
							className="cursor-pointer text-[11px] text-accent hover:underline inline-flex items-center gap-1"
						>
							<span>Edit</span>
							<ArrowRight className="w-3 h-3" />
						</button>
					</div>

					<div className="space-y-2.5 text-xs">
						<div className="flex items-center justify-between gap-2">
							<span className="text-subtext0">Display Name</span>
							<span className="text-text font-bold">{profile?.name || DEFAULT_PROFILE.name}</span>
						</div>
						<div className="flex items-center justify-between gap-2">
							<span className="text-subtext0">Availability Beacon</span>
							<span className="inline-flex items-center gap-1.5 text-green font-semibold">
								<span className="w-2 h-2 rounded-full bg-green" />
								<span>{statusText}</span>
							</span>
						</div>
						<div className="flex items-center justify-between gap-2">
							<span className="text-subtext0">Homepage Project Slots</span>
							<span className="text-text truncate max-w-[260px]">
								{homeSlots.length > 0
									? homeSlots.map((p) => p.title).join(', ')
									: 'No featured projects selected'}
							</span>
						</div>
					</div>
				</AdminCard>

				<AdminCard className="space-y-4">
					<div className="flex items-center justify-between border-b border-surface0 pb-3">
						<div className="flex items-center gap-2">
							<Sparkles className="w-4 h-4 text-accent" />
							<h3 className="text-xs font-bold uppercase tracking-wider text-text">
								Quick Actions
							</h3>
						</div>
					</div>

					<div className="grid grid-cols-2 gap-2.5 text-xs">
						<button
							type="button"
							onClick={() => onNavigateTab('Projects')}
							className="cursor-pointer rounded-lg border border-surface0 bg-mantle hover:border-accent hover:text-accent p-3 text-left transition-colors flex items-center gap-2"
						>
							<FolderGit2 className="w-4 h-4 text-accent shrink-0" />
							<span>Manage Projects</span>
						</button>
						<button
							type="button"
							onClick={() => onNavigateTab('About')}
							className="cursor-pointer rounded-lg border border-surface0 bg-mantle hover:border-accent hover:text-accent p-3 text-left transition-colors flex items-center gap-2"
						>
							<FileText className="w-4 h-4 text-accent shrink-0" />
							<span>Edit /about Page</span>
						</button>
						<button
							type="button"
							onClick={() => onNavigateTab('Messages')}
							className="cursor-pointer rounded-lg border border-surface0 bg-mantle hover:border-accent hover:text-accent p-3 text-left transition-colors flex items-center gap-2"
						>
							<Inbox className="w-4 h-4 text-accent shrink-0" />
							<span>Inbox ({unreadCount} unread)</span>
						</button>
						<button
							type="button"
							onClick={() => onNavigateTab('Socials')}
							className="cursor-pointer rounded-lg border border-surface0 bg-mantle hover:border-accent hover:text-accent p-3 text-left transition-colors flex items-center gap-2"
						>
							<Share2 className="w-4 h-4 text-accent shrink-0" />
							<span>Socials &amp; Links</span>
						</button>
					</div>
				</AdminCard>
			</div>

			{/* Route-to-CMS Directory Table */}
			<AdminCard className="space-y-4">
				<div className="border-b border-surface0 pb-3">
					<h3 className="text-xs font-bold uppercase tracking-wider text-text">
						Public Route Mapping (Where Edits Appear)
					</h3>
					<p className="text-xs font-sans text-subtext0 mt-0.5">
						Every public portfolio page and which CMS workspace feeds its live content.
					</p>
				</div>

				<div className="divide-y divide-surface0">
					{routeDirectory.map((item) => (
						<div
							key={item.route}
							className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
						>
							<div className="space-y-0.5 min-w-0">
								<div className="flex flex-wrap items-center gap-2">
									<Link
										href={item.route}
										target="_blank"
										className="text-xs font-bold text-accent hover:underline inline-flex items-center gap-1"
									>
										<span>{item.route}</span>
										<ExternalLink className="w-3 h-3" />
									</Link>
									<span className="text-xs font-semibold text-text">{item.name}</span>
								</div>
								<p className="text-[11px] font-sans text-subtext0 truncate">{item.sources}</p>
							</div>

							<button
								type="button"
								onClick={() => onNavigateTab(item.tab)}
								className="cursor-pointer self-start sm:self-center shrink-0 rounded-lg border border-surface0 bg-mantle hover:border-accent px-3 py-1.5 text-[11px] font-bold text-text hover:text-accent transition-colors"
							>
								{item.tabLabel}
							</button>
						</div>
					))}
				</div>
			</AdminCard>
		</div>
	);
}
