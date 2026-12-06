'use client';

import {
	Briefcase,
	ChevronDown,
	ExternalLink,
	FileText,
	FolderGit2,
	LayoutDashboard,
	LogOut,
	Mail,
	Menu,
	MessageSquare,
	Palette,
	PanelLeftClose,
	PanelLeftOpen,
	Share2,
	Terminal,
	User,
	X,
} from 'lucide-react';
import Link from 'next/link';
import type React from 'react';
import { useEffect, useRef, useState } from 'react';
import { logoutAction } from '@/app/actions';
import { getPaletteMeta, useTheme } from '@/components/theme/ThemeContext';
import { ThemeCustomizer } from '@/components/theme/ThemeCustomizer';
import type {
	Achievement,
	Certification,
	ContactMessage,
	Education,
	Experience,
	FooterLink,
	Profile,
	Project,
	SiteSettings,
	Skill,
	Testimonial,
} from '@/types';
import { AboutTab } from './AboutTab';
import { CareerTab } from './CareerTab';
import { MessagesTab } from './MessagesTab';
import { OverviewTab } from './OverviewTab';
import { ProfileTab } from './ProfileTab';
import { ProjectsTab } from './ProjectsTab';
import { SocialsTab } from './SocialsTab';
import { AdminToastProvider } from './shared/ToastProvider';
import { TestimonialsTab } from './TestimonialsTab';

type AdminShellProps = {
	profile: Profile | null;
	projects: Project[];
	skills: Skill[];
	experience: Experience[];
	education: Education[];
	certifications: Certification[];
	achievements: Achievement[];
	testimonials: Testimonial[];
	settings: SiteSettings | null;
	footerLinks: FooterLink[];
	messages: ContactMessage[];
};

type NavItem = {
	id: string;
	label: string;
	routeHint?: string;
	icon: React.ComponentType<{ className?: string }>;
	badge?: number;
	highlightBadge?: boolean;
};

export function AdminShell({
	profile,
	projects,
	skills,
	experience,
	education,
	certifications,
	achievements,
	testimonials,
	settings,
	footerLinks,
	messages,
}: AdminShellProps) {
	const [activeTab, setActiveTab] = useState<string>('Overview');
	const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
	const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
	const [themeMenuOpen, setThemeMenuOpen] = useState(false);
	const themePopoverRef = useRef<HTMLDivElement>(null);
	const { palette } = useTheme();
	const paletteMeta = getPaletteMeta(palette);

	useEffect(() => {
		try {
			if (localStorage.getItem('admin-sidebar-collapsed') === 'true') {
				setSidebarCollapsed(true);
			}
		} catch {
			// ignore storage errors
		}
	}, []);

	function handleToggleSidebar() {
		setSidebarCollapsed((prev) => {
			const next = !prev;
			try {
				localStorage.setItem('admin-sidebar-collapsed', String(next));
			} catch {
				// ignore storage errors
			}
			return next;
		});
	}

	useEffect(() => {
		if (!themeMenuOpen) return;
		function handlePointerDown(e: PointerEvent) {
			if (themePopoverRef.current && !themePopoverRef.current.contains(e.target as Node)) {
				setThemeMenuOpen(false);
			}
		}
		function handleKeyDown(e: KeyboardEvent) {
			if (e.key === 'Escape') setThemeMenuOpen(false);
		}
		document.addEventListener('pointerdown', handlePointerDown);
		window.addEventListener('keydown', handleKeyDown);
		return () => {
			document.removeEventListener('pointerdown', handlePointerDown);
			window.removeEventListener('keydown', handleKeyDown);
		};
	}, [themeMenuOpen]);

	const unreadCount = messages.filter((m) => !m.read).length;
	const pendingTestimonials = testimonials.filter((t) => !t.approved).length;
	const careerTotal = experience.length + achievements.length + education.length;

	const navGroups: Array<{ title: string; items: NavItem[] }> = [
		{
			title: 'Workspace',
			items: [
				{
					id: 'Overview',
					label: 'Overview',
					routeHint: 'CMS Home',
					icon: LayoutDashboard,
				},
			],
		},
		{
			title: 'Pages & Content',
			items: [
				{
					id: 'Profile',
					label: 'Hero & Identity',
					routeHint: '/',
					icon: User,
				},
				{
					id: 'About',
					label: 'About Page',
					routeHint: '/about',
					icon: FileText,
				},
				{
					id: 'Projects',
					label: 'Projects',
					routeHint: '/projects',
					icon: FolderGit2,
					badge: projects.length,
				},
				{
					id: 'Career',
					label: 'Career & Timeline',
					routeHint: '/experience',
					icon: Briefcase,
					badge: careerTotal,
				},
				{
					id: 'Socials',
					label: 'Socials & Links',
					routeHint: '/socials',
					icon: Share2,
				},
			],
		},
		{
			title: 'Engagement',
			items: [
				{
					id: 'Messages',
					label: 'Inbox',
					routeHint: '/contact',
					icon: Mail,
					badge: unreadCount > 0 ? unreadCount : messages.length,
					highlightBadge: unreadCount > 0,
				},
				{
					id: 'Testimonials',
					label: 'Testimonials',
					routeHint: 'Moderation',
					icon: MessageSquare,
					badge: pendingTestimonials > 0 ? pendingTestimonials : testimonials.length,
					highlightBadge: pendingTestimonials > 0,
				},
			],
		},
	];

	const activeMeta =
		navGroups.flatMap((g) => g.items).find((item) => item.id === activeTab) ??
		navGroups[0].items[0];

	function handleSelectTab(tabId: string) {
		setActiveTab(tabId);
		setMobileMenuOpen(false);
	}

	function renderSidebar(isCollapsed: boolean) {
		return (
			<div className="flex flex-col h-full">
				{/* Brand Header */}
				<div
					className={`flex items-center border-b border-surface0 h-16 ${
						isCollapsed ? 'justify-center px-2' : 'justify-between gap-2 px-4'
					}`}
				>
					{isCollapsed ? (
						<button
							type="button"
							onClick={handleToggleSidebar}
							aria-label="Expand sidebar"
							title="Expand sidebar"
							className="p-2 rounded-lg border border-surface1 bg-base text-accent hover:border-accent/60 transition-colors"
						>
							<PanelLeftOpen className="w-4 h-4" />
						</button>
					) : (
						<>
							<button
								type="button"
								onClick={() => handleSelectTab('Overview')}
								title="Portfolio CMS Overview"
								className="flex items-center gap-2.5 text-left group"
							>
								<div className="w-8 h-8 rounded-lg border border-surface0 bg-base flex items-center justify-center text-accent group-hover:border-accent/50 transition-colors shrink-0">
									<Terminal className="w-4 h-4" />
								</div>
								<div>
									<div className="text-xs font-bold tracking-wider uppercase text-text">
										Portfolio CMS
									</div>
									<div className="text-[10px] text-subtext0 truncate max-w-[140px]">
										{profile?.name || 'Admin Studio'}
									</div>
								</div>
							</button>

							<div className="flex items-center gap-1 shrink-0">
								<button
									type="button"
									onClick={handleToggleSidebar}
									aria-label="Retract sidebar"
									title="Retract sidebar"
									className="hidden md:inline-flex p-1.5 rounded-lg border border-surface1 bg-base text-text hover:text-accent hover:border-accent/60 transition-colors"
								>
									<PanelLeftClose className="w-4 h-4" />
								</button>
								<button
									type="button"
									onClick={() => setMobileMenuOpen(false)}
									aria-label="Close navigation menu"
									className="md:hidden p-1.5 rounded-lg text-subtext0 hover:text-text hover:bg-surface0 transition-colors"
								>
									<X className="w-4 h-4" />
								</button>
							</div>
						</>
					)}
				</div>

				{/* Grouped Navigation */}
				<nav
					className={`flex-1 overflow-y-auto py-4 ${
						isCollapsed ? 'px-2 space-y-4' : 'px-3 space-y-6'
					}`}
				>
					{navGroups.map((group, groupIdx) => (
						<div key={group.title} className="space-y-1.5">
							{isCollapsed ? (
								groupIdx > 0 && <hr className="border-surface0 mx-1 my-2" />
							) : (
								<div className="px-2.5 text-[10px] font-bold uppercase tracking-widest text-overlay1">
									{group.title}
								</div>
							)}
							<div className="space-y-1">
								{group.items.map((item) => {
									const Icon = item.icon;
									const isActive = activeTab === item.id;
									const tooltip = item.routeHint ? `${item.label} (${item.routeHint})` : item.label;
									return (
										<button
											key={item.id}
											type="button"
											onClick={() => handleSelectTab(item.id)}
											title={isCollapsed ? tooltip : undefined}
											aria-label={isCollapsed ? tooltip : undefined}
											className={`relative w-full flex items-center rounded-lg text-xs transition-colors ${
												isCollapsed ? 'justify-center p-2.5' : 'justify-between gap-2 px-2.5 py-2'
											} ${
												isActive
													? 'bg-base text-accent border border-surface0 shadow-sm font-semibold'
													: 'text-subtext1 hover:text-text hover:bg-surface0/40 border border-transparent'
											}`}
										>
											<div className="flex items-center gap-2.5 min-w-0">
												<Icon
													className={`w-4 h-4 shrink-0 ${
														isActive ? 'text-accent' : 'text-subtext0'
													}`}
												/>
												{!isCollapsed && (
													<div className="text-left truncate">
														<div className="truncate">{item.label}</div>
														{item.routeHint && (
															<div className="text-[10px] text-overlay1 font-normal truncate">
																{item.routeHint}
															</div>
														)}
													</div>
												)}
											</div>

											{isCollapsed && item.highlightBadge && (
												<span
													className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-accent"
													aria-hidden="true"
												/>
											)}

											{!isCollapsed && typeof item.badge === 'number' && (
												<span
													className={`rounded-full px-2 py-0.5 text-[10px] font-bold shrink-0 ${
														item.highlightBadge
															? 'bg-accent text-accent-fg'
															: isActive
																? 'bg-accent/15 text-accent'
																: 'bg-surface0 text-subtext0'
													}`}
												>
													{item.badge}
												</span>
											)}
										</button>
									);
								})}
							</div>
						</div>
					))}
				</nav>

				{/* Bottom Quick Links & Logout */}
				<div className={`border-t border-surface0 space-y-2 ${isCollapsed ? 'p-2' : 'p-3'}`}>
					<Link
						href="/"
						target="_blank"
						title={isCollapsed ? 'Open Live Portfolio' : undefined}
						aria-label={isCollapsed ? 'Open Live Portfolio' : undefined}
						className={`w-full flex items-center rounded-lg border border-surface0 bg-base text-xs text-subtext1 hover:border-accent/50 hover:text-accent transition-colors ${
							isCollapsed ? 'justify-center p-2.5' : 'justify-between px-3 py-2'
						}`}
					>
						{!isCollapsed && <span>Open Live Portfolio</span>}
						<ExternalLink className="w-3.5 h-3.5 shrink-0" />
					</Link>

					<form action={logoutAction}>
						<button
							type="submit"
							title={isCollapsed ? 'Sign Out' : undefined}
							aria-label={isCollapsed ? 'Sign Out' : undefined}
							className={`w-full flex items-center justify-center rounded-lg border border-red/30 bg-red/10 text-xs font-semibold text-red hover:bg-red/20 transition-colors ${
								isCollapsed ? 'p-2.5' : 'gap-2 px-3 py-2'
							}`}
						>
							<LogOut className="w-3.5 h-3.5 shrink-0" />
							{!isCollapsed && <span>Sign Out</span>}
						</button>
					</form>
				</div>
			</div>
		);
	}

	return (
		<AdminToastProvider>
			<div className="min-h-screen bg-base text-text font-mono flex">
				{/* Desktop Sidebar (Retractable) */}
				<aside
					className={`hidden md:block shrink-0 border-r border-surface0 bg-mantle sticky top-0 h-screen transition-[width] duration-200 ${
						sidebarCollapsed ? 'w-16' : 'w-64'
					}`}
				>
					{renderSidebar(sidebarCollapsed)}
				</aside>

				{/* Mobile Drawer Sidebar */}
				{mobileMenuOpen && (
					<div className="fixed inset-0 z-50 md:hidden flex">
						<div
							className="fixed inset-0 bg-crust/80 backdrop-blur-sm"
							onClick={() => setMobileMenuOpen(false)}
							aria-hidden="true"
						/>
						<aside className="relative z-10 w-72 max-w-[85vw] bg-mantle border-r border-surface0 h-full shadow-2xl">
							{renderSidebar(false)}
						</aside>
					</div>
				)}

				{/* Main Workspace */}
				<div className="flex-1 min-w-0 flex flex-col">
					{/* Top Bar */}
					<header className="sticky top-0 z-30 border-b border-surface0 bg-mantle/90 backdrop-blur-md">
						<div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
							<div className="flex items-center gap-3 min-w-0">
								<button
									type="button"
									onClick={() => setMobileMenuOpen(true)}
									aria-label="Open navigation menu"
									className="md:hidden p-2 rounded-lg border border-surface1 bg-surface0 text-text hover:border-accent/60"
								>
									<Menu className="w-4 h-4" />
								</button>

								<div className="min-w-0">
									<div className="flex items-center gap-2">
										<h1 className="text-sm sm:text-base font-bold text-text truncate">
											{activeMeta.label}
										</h1>
										{activeMeta.routeHint && (
											<span className="hidden sm:inline-flex rounded-md border border-surface0 bg-base px-2 py-0.5 text-[10px] text-subtext0">
												{activeMeta.routeHint}
											</span>
										)}
									</div>
								</div>
							</div>

							<div className="flex items-center gap-2 sm:gap-3 shrink-0">
								<div ref={themePopoverRef} className="relative">
									<button
										type="button"
										onClick={() => setThemeMenuOpen((prev) => !prev)}
										aria-expanded={themeMenuOpen}
										aria-haspopup="dialog"
										className="inline-flex items-center gap-2 rounded-lg border border-surface0 bg-base px-2.5 sm:px-3 py-1.5 text-xs text-text hover:border-accent/50 transition-colors"
									>
										<Palette className="w-3.5 h-3.5 text-accent" />
										<span className="hidden sm:inline font-medium">{paletteMeta.name}</span>
										<span
											className="w-2.5 h-2.5 rounded-full bg-accent border border-surface1"
											aria-hidden="true"
										/>
										<ChevronDown
											className={`w-3.5 h-3.5 text-subtext0 transition-transform ${
												themeMenuOpen ? 'rotate-180' : ''
											}`}
										/>
									</button>

									{themeMenuOpen && (
										<div
											role="dialog"
											aria-label="Theme Customizer"
											className="absolute right-0 mt-2 w-72 rounded-xl border border-surface0 bg-mantle p-4 shadow-2xl z-50"
										>
											<div className="flex items-center justify-between border-b border-surface0 pb-2 mb-3">
												<span className="text-[11px] font-bold uppercase tracking-wider text-text">
													Theme &amp; Accent
												</span>
												<button
													type="button"
													onClick={() => setThemeMenuOpen(false)}
													aria-label="Close theme customizer"
													className="p-1 rounded text-subtext0 hover:text-text hover:bg-surface0"
												>
													<X className="w-3.5 h-3.5" />
												</button>
											</div>
											<ThemeCustomizer ringOffsetClass="ring-offset-mantle" />
										</div>
									)}
								</div>

								<Link
									href="/"
									target="_blank"
									className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-surface0 bg-base px-3 py-1.5 text-xs text-subtext1 hover:border-accent/50 hover:text-accent transition-colors"
								>
									<span>View Site</span>
									<ExternalLink className="w-3.5 h-3.5" />
								</Link>
							</div>
						</div>
					</header>

					{/* Tab Body */}
					<main className="flex-1 max-w-[1600px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
						{activeTab === 'Overview' && (
							<OverviewTab
								profile={profile}
								projects={projects}
								experience={experience}
								skills={skills}
								education={education}
								certifications={certifications}
								achievements={achievements}
								testimonials={testimonials}
								footerLinks={footerLinks}
								messages={messages}
								onNavigateTab={handleSelectTab}
							/>
						)}

						{activeTab === 'Profile' && <ProfileTab profile={profile} />}
						{activeTab === 'About' && <AboutTab profile={profile} />}
						{activeTab === 'Projects' && <ProjectsTab initialProjects={projects} />}
						{activeTab === 'Career' && (
							<CareerTab
								experiences={experience}
								achievements={achievements}
								education={education}
								certifications={certifications}
								skills={skills}
							/>
						)}
						{activeTab === 'Socials' && <SocialsTab profile={profile} links={footerLinks} />}
						{activeTab === 'Messages' && <MessagesTab messages={messages} />}
						{activeTab === 'Testimonials' && (
							<TestimonialsTab
								testimonials={testimonials}
								settings={settings ?? { id: 'main', show_testimonials: true }}
							/>
						)}
					</main>
				</div>
			</div>
		</AdminToastProvider>
	);
}
