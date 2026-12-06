import {
	ArrowUpRight,
	Award,
	Briefcase,
	Code2,
	Cpu,
	ExternalLink,
	FileCheck2,
	FolderGit2,
} from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import type React from 'react';
import { MinimalFooter } from '@/components/layout/Footer';
import { MinimalNav } from '@/components/layout/Navigation';
import { getCertifications } from '@/lib/data/certifications';
import { getExperience } from '@/lib/data/experience';
import { getFooterLinks } from '@/lib/data/footer';
import { getProfile } from '@/lib/data/profile';
import { getSkills } from '@/lib/data/skills';
import {
	buildSCurveSvg,
	buildTimelineItems,
	type TimelineIconName,
	type TimelineLink,
} from '@/lib/timeline';
import { displayText, ensureExternalUrl } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
	title: 'Experience — Harshil P',
	description:
		'Engineering roles, internships, leadership positions, certifications, and technical skills.',
};

const TIMELINE_ICONS: Record<
	TimelineIconName,
	React.ComponentType<{ className?: string; style?: React.CSSProperties }>
> = {
	code: Code2,
	briefcase: Briefcase,
};

function TimelineLinks({ links }: { links: TimelineLink[] }) {
	if (!links.length) return null;

	return (
		<div className="flex flex-wrap items-center gap-3 pt-2">
			{links.map((link) => {
				const Icon =
					link.label === 'Repository'
						? FolderGit2
						: link.label === 'Certificate' || link.label === 'Recommendation'
							? FileCheck2
							: ArrowUpRight;

				if (link.isInternal) {
					return (
						<Link
							key={`${link.label}-${link.url}`}
							href={link.url}
							className="inline-flex items-center gap-1 text-xs font-mono text-accent hover:underline font-medium"
						>
							<span>{link.label}</span>
							<ArrowUpRight className="w-3 h-3" />
						</Link>
					);
				}

				return (
					<a
						key={`${link.label}-${link.url}`}
						href={ensureExternalUrl(link.url)}
						target="_blank"
						rel="noopener noreferrer"
						className="inline-flex items-center gap-1 text-xs font-mono text-accent hover:underline font-medium"
					>
						<Icon className="w-3 h-3" />
						<span>{link.label}</span>
						<ArrowUpRight className="w-3 h-3" />
					</a>
				);
			})}
		</div>
	);
}

export default async function ExperiencePage() {
	const [profile, experience, certifications, skills, footerLinks] = await Promise.all([
		getProfile(),
		getExperience(),
		getCertifications(),
		getSkills(),
		getFooterLinks(),
	]);

	const milestones = buildTimelineItems(experience);
	const svgCurve = buildSCurveSvg(milestones.length);

	return (
		<div className="min-h-screen flex flex-col bg-base text-text selection:bg-surface1 selection:text-accent font-mono transition-colors">
			<MinimalNav
				name={profile?.name ?? 'harshil'}
				email={profile?.email ?? 'harshilp1234@gmail.com'}
				github={profile?.social?.github ?? 'https://github.com/erzer12'}
				resume={profile?.resume}
				linkedin={profile?.social?.linkedin ?? 'https://www.linkedin.com/in/harshilp1/'}
				externalLinks={footerLinks}
			/>

			<main className="flex-1 mx-auto w-full max-w-7xl px-6 sm:px-8 md:px-12 lg:px-16 py-6 sm:py-10 space-y-12 pb-20">
				{/* Page Header */}
				<header className="space-y-3 border-b border-surface0 pb-6">
					<div className="space-y-1">
						<div className="flex items-center gap-2">
							<h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-text">
								Experience
							</h1>
						</div>
						<p className="text-subtext0 text-sm font-sans max-w-2xl leading-relaxed">
							Engineering roles, internships, leadership positions, certifications, and technical
							capabilities.
						</p>
					</div>
				</header>

				{/* Primary Visual Element: CMS-Driven Twisting S-Curve Timeline */}
				<section aria-label="Experience timeline">
					{milestones.length === 0 ? (
						<div className="rounded-xl border border-surface0 bg-base p-10 text-center text-xs font-mono text-subtext0 shadow-lg">
							No experience entries published yet. Add roles in /admin.
						</div>
					) : (
						<div className="relative w-full py-4">
							{/* Desktop S-Curve Timeline */}
							<div className="hidden md:block relative w-full max-w-5xl mx-auto py-8">
								<svg
									className="absolute top-0 left-1/2 -translate-x-1/2 w-72 h-full pointer-events-none"
									viewBox={`0 0 280 ${svgCurve.height}`}
									fill="none"
									preserveAspectRatio="none"
									aria-hidden="true"
								>
									<defs>
										<linearGradient id="scurve-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
											<stop offset="0%" stopColor="var(--color-peach)" stopOpacity="0.85" />
											<stop offset="35%" stopColor="var(--color-blue)" stopOpacity="0.85" />
											<stop offset="70%" stopColor="var(--color-green)" stopOpacity="0.85" />
											<stop offset="100%" stopColor="var(--color-mauve)" stopOpacity="0.85" />
										</linearGradient>
									</defs>

									<path
										d={svgCurve.path}
										stroke="url(#scurve-gradient)"
										strokeWidth="2.5"
										strokeDasharray="6 4"
										className="motion-safe:animate-pulse"
									/>
								</svg>

								<div className="relative space-y-14">
									{milestones.map((milestone, index) => {
										const isLeft = index % 2 === 0;
										const Icon = TIMELINE_ICONS[milestone.iconName];

										return (
											<div
												key={milestone.id}
												className={`relative flex items-center ${
													isLeft ? 'flex-row' : 'flex-row-reverse'
												} justify-between`}
											>
												<div className="w-[43%]">
													<div
														className="group p-5 rounded-xl border border-surface0 bg-base hover:bg-surface0/25 hover:border-surface1 transition-all duration-200 shadow-lg space-y-2.5 relative"
														style={{
															borderLeftWidth: isLeft ? '3px' : '1px',
															borderRightWidth: !isLeft ? '3px' : '1px',
															borderLeftColor: isLeft ? milestone.accentColor : undefined,
															borderRightColor: !isLeft ? milestone.accentColor : undefined,
														}}
													>
														<div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-subtext1">
															<div className="flex items-center gap-2 min-w-0">
																<span className="font-semibold text-text truncate">
																	{milestone.organization}
																</span>
																{milestone.badge && (
																	<span className="text-[10px] px-2 py-0.5 rounded bg-surface0 text-accent font-semibold">
																		{milestone.badge}
																	</span>
																)}
															</div>
															{milestone.date && (
																<span className="text-[11px] opacity-80 shrink-0">
																	{milestone.date}
																</span>
															)}
														</div>

														<h3 className="text-base font-bold font-sans text-text group-hover:text-accent transition-colors">
															{milestone.title}
														</h3>

														{milestone.description && (
															<p className="text-xs sm:text-sm font-sans text-subtext0 leading-relaxed">
																{milestone.description}
															</p>
														)}

														{milestone.bullets && milestone.bullets.length > 0 && (
															<ul className="space-y-1.5 text-xs font-sans text-subtext0 leading-relaxed">
																{milestone.bullets.map((bullet) => (
																	<li key={bullet} className="flex items-start gap-2">
																		<span className="text-accent font-mono select-none mt-0.5">
																			▸
																		</span>
																		<span>{bullet}</span>
																	</li>
																))}
															</ul>
														)}

														{milestone.tags && milestone.tags.length > 0 && (
															<div className="flex flex-wrap gap-1.5 pt-1">
																{milestone.tags.slice(0, 5).map((tag) => (
																	<span
																		key={tag}
																		className="text-[10.5px] font-mono px-2 py-0.5 rounded bg-surface0/60 text-subtext1 border border-surface0"
																	>
																		{tag}
																	</span>
																))}
																{milestone.tags.length > 5 && (
																	<span
																		className="text-[10.5px] font-mono px-2 py-0.5 rounded bg-surface0/40 text-subtext1"
																		title={milestone.tags.slice(5).join(', ')}
																	>
																		+{milestone.tags.length - 5}
																	</span>
																)}
															</div>
														)}

														<TimelineLinks links={milestone.links} />
													</div>
												</div>

												<div className="absolute left-1/2 -translate-x-1/2 flex items-center justify-center z-10">
													<div
														className="w-11 h-11 rounded-full bg-mantle border-2 shadow-lg flex items-center justify-center transition-transform hover:scale-110"
														style={{ borderColor: milestone.accentColor }}
														title={milestone.title}
													>
														<Icon className="w-5 h-5" style={{ color: milestone.accentColor }} />
													</div>
												</div>

												<div className="w-[43%]" />
											</div>
										);
									})}
								</div>
							</div>

							{/* Mobile Vertical Timeline */}
							<div className="block md:hidden relative pl-8 sm:pl-10 py-4 space-y-8">
								<div
									className="absolute left-3.5 sm:left-4.5 top-2 bottom-2 w-0.5"
									style={{
										background:
											'linear-gradient(to bottom, var(--color-peach), var(--color-blue), var(--color-green), var(--color-mauve))',
									}}
									aria-hidden="true"
								/>

								{milestones.map((milestone) => {
									const Icon = TIMELINE_ICONS[milestone.iconName];

									return (
										<div key={milestone.id} className="relative space-y-2">
											<div
												className="absolute -left-[30px] sm:-left-[34px] top-1 w-8 h-8 rounded-full bg-mantle border-2 flex items-center justify-center shadow-md z-10"
												style={{ borderColor: milestone.accentColor }}
											>
												<Icon className="w-3.5 h-3.5" style={{ color: milestone.accentColor }} />
											</div>

											<div
												className="p-4 rounded-xl border border-surface0 bg-base space-y-2 shadow-lg"
												style={{
													borderLeftWidth: '3px',
													borderLeftColor: milestone.accentColor,
												}}
											>
												<div className="flex flex-wrap items-baseline justify-between gap-1 text-[11px] font-mono text-subtext1">
													<span className="font-semibold text-text">{milestone.organization}</span>
													{milestone.date && <span>{milestone.date}</span>}
												</div>

												<h3 className="text-sm font-bold font-sans text-text">{milestone.title}</h3>

												{milestone.description && (
													<p className="text-xs font-sans text-subtext0 leading-relaxed">
														{milestone.description}
													</p>
												)}

												{milestone.bullets && milestone.bullets.length > 0 && (
													<ul className="space-y-1 text-xs font-sans text-subtext0 leading-relaxed">
														{milestone.bullets.map((bullet) => (
															<li key={bullet} className="flex items-start gap-1.5">
																<span className="text-accent font-mono select-none mt-0.5">▸</span>
																<span>{bullet}</span>
															</li>
														))}
													</ul>
												)}

												{milestone.tags && milestone.tags.length > 0 && (
													<div className="flex flex-wrap gap-1 pt-1">
														{milestone.tags.slice(0, 4).map((tag) => (
															<span
																key={tag}
																className="text-[10px] font-mono px-2 py-0.5 rounded bg-surface0/60 text-subtext1"
															>
																{tag}
															</span>
														))}
													</div>
												)}

												<TimelineLinks links={milestone.links} />
											</div>
										</div>
									);
								})}
							</div>
						</div>
					)}
				</section>

				{/* Certifications & Credentials (CMS) */}
				{certifications.length > 0 && (
					<section className="space-y-5 pt-4 border-t border-surface0">
						<div className="flex items-center gap-2">
							<Award className="w-4 h-4 text-accent" />
							<h2 className="text-base sm:text-lg font-bold text-text uppercase tracking-wider">
								Certifications &amp; Credentials
							</h2>
						</div>

						<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
							{certifications.map((cert) => (
								<div
									key={cert.id}
									className="rounded-xl border border-surface0 bg-base p-5 flex flex-col justify-between space-y-3 shadow-lg hover:border-surface1 transition-colors"
								>
									<div className="space-y-1.5">
										<div className="flex items-center justify-between gap-2 text-[11px] font-mono text-subtext1">
											<span className="text-accent font-semibold">{displayText(cert.issuer)}</span>
											{cert.date && <span>{displayText(cert.date)}</span>}
										</div>
										<h3 className="text-sm font-bold font-sans text-text leading-snug">
											{displayText(cert.name)}
										</h3>
									</div>

									{cert.link && (
										<div className="pt-2 border-t border-surface0">
											<a
												href={ensureExternalUrl(cert.link)}
												target="_blank"
												rel="noopener noreferrer"
												className="inline-flex items-center gap-1.5 text-xs font-mono text-accent hover:underline font-medium"
											>
												<span>Verify Credential</span>
												<ExternalLink className="w-3 h-3" />
											</a>
										</div>
									)}
								</div>
							))}
						</div>
					</section>
				)}

				{/* Technical Skills Matrix (CMS) */}
				{skills.length > 0 && (
					<section className="space-y-5 pt-4 border-t border-surface0">
						<div className="flex items-center gap-2">
							<Cpu className="w-4 h-4 text-accent" />
							<h2 className="text-base sm:text-lg font-bold text-text uppercase tracking-wider">
								Technical Skills
							</h2>
						</div>

						<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
							{skills.map((group) => (
								<div
									key={group.id}
									className="rounded-xl border border-surface0 bg-base p-5 space-y-3 shadow-lg hover:border-surface1 transition-colors"
								>
									<h3 className="text-xs font-mono font-bold uppercase tracking-wider text-accent">
										{displayText(group.category)}
									</h3>
									<div className="flex flex-wrap gap-1.5">
										{group.skills.map((skill) => (
											<span
												key={skill}
												className="text-[11px] font-mono px-2.5 py-1 rounded-md bg-surface0/60 text-subtext1 border border-surface0 hover:text-text hover:border-surface1 transition-colors"
											>
												{displayText(skill)}
											</span>
										))}
									</div>
								</div>
							))}
						</div>
					</section>
				)}
			</main>

			<MinimalFooter
				email={profile?.email}
				github={profile?.social?.github}
				linkedin={profile?.social?.linkedin}
				instagram={profile?.social?.instagram}
			/>
		</div>
	);
}
