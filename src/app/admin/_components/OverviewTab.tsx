'use client';

import {
	ArrowRight,
	Briefcase,
	ExternalLink,
	FileText,
	FolderGit2,
	Inbox,
	Link2,
	MessageSquare,
	Sparkles,
	UserCheck,
} from 'lucide-react';
import Link from 'next/link';
import { resolveAboutContent } from '@/lib/about';
import { resolveSocialLinks } from '@/lib/socials';
import type {
	Achievement,
	Certification,
	ContactMessage,
	Education,
	Experience,
	FooterLink,
	Profile,
	Project,
	Skill,
	Testimonial,
} from '@/types';
import { AdminCard } from './shared/AdminPrimitives';

type OverviewProps = {
	profile: Profile | null;
	projects: Project[];
	experience: Experience[];
	skills: Skill[];
	education: Education[];
	certifications: Certification[];
	achievements: Achievement[];
	testimonials: Testimonial[];
	footerLinks: FooterLink[];
	messages: ContactMessage[];
	onNavigateTab: (tab: string) => void;
};

export function OverviewTab({
	profile,
	projects,
	experience,
	skills,
	education,
	certifications,
	achievements,
	testimonials,
	footerLinks,
	messages,
	onNavigateTab,
}: OverviewProps) {
	const featuredProjects = projects.filter((p) => p.featured);
	const homeSlots = featuredProjects.slice(0, 2);
	const caseStudiesCount = projects.filter((p) => Boolean(p.long_description?.trim())).length;
	const unreadCount = messages.filter((m) => !m.read).length;
	const pendingTestimonials = testimonials.filter((t) => !t.approved).length;
	const socialCount = resolveSocialLinks(profile, footerLinks).length;
	const about = resolveAboutContent(profile);

	const statusText = profile?.social?.availability_status?.trim() || 'Open to opportunities';

	const stats = [
		{
			label: 'Projects & Case Studies',
			value: `${projects.length}`,
			sub: `${homeSlots.length}/2 Home slots • ${caseStudiesCount} rich writeups`,
			icon: FolderGit2,
			tab: 'Projects',
		},
		{
			label: 'Career & Credentials',
			value: `${experience.length + achievements.length + education.length}`,
			sub: `${certifications.length} certs • ${skills.length} skill groups`,
			icon: Briefcase,
			tab: 'Career',
		},
		{
			label: 'Inbox & Testimonials',
			value: `${messages.length}`,
			sub:
				unreadCount > 0 || pendingTestimonials > 0
					? `${unreadCount} unread • ${pendingTestimonials} pending reviews`
					: `${testimonials.length} endorsements active`,
			icon: Inbox,
			tab: unreadCount > 0 ? 'Messages' : 'Testimonials',
			highlight: unreadCount > 0 || pendingTestimonials > 0,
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
			sources: `Hero (${profile?.name || 'Harshil P'}), ${profile?.social?.affiliations?.length ?? 3} Affiliations, Top 2 Featured Projects`,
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
			name: 'Experience Timeline & Credentials',
			sources: `${experience.length} experience roles, ${certifications.length} certs, ${skills.length} skill groups`,
			tab: 'Career',
			tabLabel: 'Open Career Studio',
		},
		{
			route: '/socials',
			name: 'Socials Hub & Nav Drawer Links',
			sources: `${socialCount} live platform cards synced from Profile + CMS links`,
			tab: 'Socials',
			tabLabel: 'Manage Socials',
		},
		{
			route: '/contact',
			name: 'Contact & Testimonials',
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

			{/* Active Hero & Homepage Featured Slots Strip */}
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
							<span className="text-text font-bold">{profile?.name || 'Harshil P'}</span>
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
							<span className="text-text">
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
							onClick={() => onNavigateTab('Testimonials')}
							className="cursor-pointer rounded-lg border border-surface0 bg-mantle hover:border-accent hover:text-accent p-3 text-left transition-colors flex items-center gap-2"
						>
							<MessageSquare className="w-4 h-4 text-accent shrink-0" />
							<span>Reviews ({pendingTestimonials} pending)</span>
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
