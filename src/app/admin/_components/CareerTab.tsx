'use client';

import {
	Award,
	Briefcase,
	Code2,
	ExternalLink,
	Eye,
	GitBranch,
	GraduationCap,
	Info,
	Trophy,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { buildSCurveSvg, buildTimelineItems, type TimelineIconName } from '@/lib/timeline';
import type { Achievement, Certification, Education, Experience, Skill } from '@/types';
import { AchievementsTab } from './AchievementsTab';
import { CertificationsTab } from './CertificationsTab';
import { EducationTab } from './EducationTab';
import { ExperienceTab } from './ExperienceTab';
import { SkillsTab } from './SkillsTab';
import { AdminCard, LivePreviewFrame } from './shared/AdminPrimitives';

type CareerSubTab =
	| 'timeline'
	| 'experience'
	| 'achievements'
	| 'education'
	| 'certifications'
	| 'skills';

type Props = {
	experiences: Experience[];
	achievements: Achievement[];
	education: Education[];
	certifications: Certification[];
	skills: Skill[];
};

const ICON_MAP: Record<TimelineIconName, React.ReactNode> = {
	code: <Code2 className="w-3.5 h-3.5" />,
	briefcase: <Briefcase className="w-3.5 h-3.5" />,
};

export function CareerTab({
	experiences: initialExperiences,
	achievements: initialAchievements,
	education: initialEducation,
	certifications: initialCertifications,
	skills: initialSkills,
}: Props) {
	const [subTab, setSubTab] = useState<CareerSubTab>('experience');
	const [experiences, setExperiences] = useState(initialExperiences);
	const [achievements, setAchievements] = useState(initialAchievements);
	const [education, setEducation] = useState(initialEducation);
	const [certifications, setCertifications] = useState(initialCertifications);
	const [skills, setSkills] = useState(initialSkills);

	const timelineItems = useMemo(() => buildTimelineItems(experiences), [experiences]);
	const svgCurve = useMemo(() => buildSCurveSvg(timelineItems.length), [timelineItems.length]);

	const tabs: Array<{
		id: CareerSubTab;
		label: string;
		count?: number;
		icon: React.ReactNode;
	}> = [
		{
			id: 'experience',
			label: 'Roles',
			count: experiences.length,
			icon: <Briefcase className="w-3.5 h-3.5" />,
		},
		{
			id: 'achievements',
			label: 'Achievements',
			count: achievements.length,
			icon: <Trophy className="w-3.5 h-3.5" />,
		},
		{
			id: 'education',
			label: 'Education',
			count: education.length,
			icon: <GraduationCap className="w-3.5 h-3.5" />,
		},
		{
			id: 'certifications',
			label: 'Certifications',
			count: certifications.length,
			icon: <Award className="w-3.5 h-3.5" />,
		},
		{
			id: 'skills',
			label: 'Skill Groups',
			count: skills.length,
			icon: <Code2 className="w-3.5 h-3.5" />,
		},
		{
			id: 'timeline',
			label: 'Timeline Preview',
			count: timelineItems.length,
			icon: <GitBranch className="w-3.5 h-3.5" />,
		},
	];

	return (
		<div className="space-y-6 font-mono">
			{/* Sub-tab Bar */}
			<div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-surface0 bg-mantle p-1.5">
				<div className="flex flex-wrap items-center gap-1">
					{tabs.map((tab) => {
						const active = subTab === tab.id;
						return (
							<button
								key={tab.id}
								type="button"
								onClick={() => setSubTab(tab.id)}
								className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
									active
										? 'bg-base text-accent shadow-sm border border-surface0'
										: 'text-subtext0 hover:text-text hover:bg-surface0/40'
								}`}
							>
								{tab.icon}
								<span>{tab.label}</span>
								{typeof tab.count === 'number' && (
									<span
										className={`rounded-full px-1.5 py-0.5 text-[10px] ${
											active ? 'bg-accent/15 text-accent' : 'bg-surface0 text-subtext0'
										}`}
									>
										{tab.count}
									</span>
								)}
							</button>
						);
					})}
				</div>

				<a
					href="/experience"
					target="_blank"
					rel="noreferrer"
					className="inline-flex items-center gap-1.5 rounded-lg border border-surface0 bg-base px-3 py-1.5 text-[11px] text-subtext1 hover:border-accent/50 hover:text-accent transition-colors"
				>
					<Eye className="w-3.5 h-3.5" />
					<span>Live /experience</span>
					<ExternalLink className="w-3 h-3" />
				</a>
			</div>

			{/* Sub-tab Body */}
			{subTab === 'experience' && (
				<ExperienceTab experiences={experiences} onItemsChange={setExperiences} />
			)}
			{subTab === 'achievements' && (
				<AchievementsTab achievements={achievements} onItemsChange={setAchievements} />
			)}
			{subTab === 'education' && (
				<EducationTab education={education} onItemsChange={setEducation} />
			)}
			{subTab === 'certifications' && (
				<CertificationsTab certifications={certifications} onItemsChange={setCertifications} />
			)}
			{subTab === 'skills' && <SkillsTab skills={skills} onItemsChange={setSkills} />}

			{subTab === 'timeline' && (
				<LivePreviewFrame title="/experience Roles & Credentials Preview" routeBadge="/experience">
					<div className="space-y-4">
						<div className="flex items-start gap-2.5 rounded-lg border border-blue/30 bg-blue/5 p-3 text-xs text-subtext1">
							<Info className="w-4 h-4 text-blue shrink-0 mt-0.5" />
							<p>
								Public <code className="text-text">/experience</code> shows only your{' '}
								<strong className="text-text">Roles</strong> in the exact custom order you set (plus{' '}
								<strong className="text-text">Certifications</strong> &amp;{' '}
								<strong className="text-text">Skills</strong> below). Achievements and Education are
								kept private in CMS tabs.
							</p>
						</div>

						{timelineItems.length === 0 ? (
							<AdminCard className="p-8 text-center text-xs text-subtext0">
								No experience entries published yet. Add roles under the Roles tab.
							</AdminCard>
						) : (
							<div className="relative space-y-8 py-4">
								<svg
									className="hidden md:block absolute top-0 left-1/2 -translate-x-1/2 w-72 h-full pointer-events-none"
									viewBox={`0 0 280 ${svgCurve.height}`}
									fill="none"
									preserveAspectRatio="none"
									aria-hidden="true"
								>
									<defs>
										<linearGradient id="scurve-gradient-preview" x1="0%" y1="0%" x2="0%" y2="100%">
											<stop offset="0%" stopColor="var(--color-peach)" stopOpacity="0.85" />
											<stop offset="35%" stopColor="var(--color-blue)" stopOpacity="0.85" />
											<stop offset="70%" stopColor="var(--color-green)" stopOpacity="0.85" />
											<stop offset="100%" stopColor="var(--color-mauve)" stopOpacity="0.85" />
										</linearGradient>
									</defs>
									<path
										d={svgCurve.path}
										stroke="url(#scurve-gradient-preview)"
										strokeWidth="2.5"
										strokeDasharray="6 4"
									/>
								</svg>

								{timelineItems.map((item, idx) => {
									const isLeft = idx % 2 === 0;
									return (
										<div
											key={item.id}
											className={`relative flex items-center ${
												isLeft ? 'md:flex-row' : 'md:flex-row-reverse'
											} justify-between`}
										>
											<div className="w-full md:w-[43%]">
												<AdminCard
													className="p-4 space-y-2.5"
													style={{
														borderLeftWidth: isLeft ? '3px' : '1px',
														borderRightWidth: !isLeft ? '3px' : '1px',
														borderLeftColor: isLeft ? item.accentColor : undefined,
														borderRightColor: !isLeft ? item.accentColor : undefined,
													}}
												>
													<div className="flex items-center justify-between gap-2 text-[10px]">
														<span
															className="inline-flex items-center gap-1 rounded-full border border-surface0 bg-mantle px-2 py-0.5 font-semibold uppercase tracking-wider"
															style={{ color: item.accentColor }}
														>
															{ICON_MAP[item.iconName]}
															<span>{item.badge || item.kind}</span>
														</span>
														<span className="text-subtext0">{item.date}</span>
													</div>

													<div>
														<h4 className="text-sm font-bold text-text">{item.title}</h4>
														{item.organization && (
															<p className="text-xs text-subtext1">{item.organization}</p>
														)}
													</div>

													{item.description && (
														<p className="text-xs text-subtext0 leading-relaxed">
															{item.description}
														</p>
													)}

													{item.bullets && item.bullets.length > 0 && (
														<ul className="space-y-1 text-xs text-subtext0">
															{item.bullets.map((b) => (
																<li key={b} className="flex items-start gap-1.5">
																	<span className="text-accent select-none">▸</span>
																	<span>{b}</span>
																</li>
															))}
														</ul>
													)}

													{item.tags && item.tags.length > 0 && (
														<div className="flex flex-wrap gap-1 pt-1">
															{item.tags.map((t) => (
																<span
																	key={t}
																	className="rounded bg-mantle border border-surface0 px-1.5 py-0.5 text-[10px] text-subtext1"
																>
																	{t}
																</span>
															))}
														</div>
													)}

													{item.links.length > 0 && (
														<div className="flex flex-wrap gap-2 pt-1.5 border-t border-surface0/70">
															{item.links.map((link) => (
																<span
																	key={`${item.id}-${link.url}`}
																	className="inline-flex items-center gap-1 text-[10px] text-accent"
																>
																	<span>{link.label}</span>
																	<ExternalLink className="w-2.5 h-2.5" />
																</span>
															))}
														</div>
													)}
												</AdminCard>
											</div>

											<div className="hidden md:flex absolute left-1/2 -translate-x-1/2 items-center justify-center z-10">
												<div
													className="w-9 h-9 rounded-full bg-mantle border-2 shadow-md flex items-center justify-center"
													style={{ borderColor: item.accentColor, color: item.accentColor }}
												>
													{ICON_MAP[item.iconName]}
												</div>
											</div>

											<div className="hidden md:block w-[43%]" />
										</div>
									);
								})}
							</div>
						)}

						{/* Certifications Preview matching /experience */}
						{certifications.length > 0 && (
							<div className="pt-4 border-t border-surface0 space-y-3">
								<div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-text">
									<Award className="w-4 h-4 text-accent" />
									<span>Certifications &amp; Credentials ({certifications.length})</span>
								</div>
								<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
									{certifications.map((cert) => (
										<AdminCard key={cert.id} className="p-4 space-y-2">
											<div className="flex items-center justify-between gap-2 text-[10px] text-subtext0">
												<span className="text-accent font-semibold">{cert.issuer}</span>
												{cert.date && <span>{cert.date}</span>}
											</div>
											<h4 className="text-xs font-bold text-text">{cert.name}</h4>
										</AdminCard>
									))}
								</div>
							</div>
						)}

						{/* Technical Skills Preview matching /experience */}
						{skills.length > 0 && (
							<div className="pt-4 border-t border-surface0 space-y-3">
								<div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-text">
									<Code2 className="w-4 h-4 text-accent" />
									<span>Technical Skills ({skills.length})</span>
								</div>
								<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
									{skills.map((group) => (
										<AdminCard key={group.id} className="p-4 space-y-2">
											<h4 className="text-[11px] font-bold uppercase tracking-wider text-accent">
												{group.category}
											</h4>
											<div className="flex flex-wrap gap-1.5">
												{group.skills.map((skill) => (
													<span
														key={skill}
														className="rounded bg-mantle border border-surface0 px-2 py-0.5 text-[10px] text-subtext1"
													>
														{skill}
													</span>
												))}
											</div>
										</AdminCard>
									))}
								</div>
							</div>
						)}
					</div>
				</LivePreviewFrame>
			)}
		</div>
	);
}
