import { displayText } from '@/lib/utils';
import type { Experience } from '@/types';

export type TimelineLink = {
	url: string;
	label: string;
	isInternal?: boolean;
};

export type TimelineIconName = 'code' | 'briefcase';

export type TimelineItem = {
	id: string;
	kind: 'experience';
	title: string;
	organization: string;
	badge?: string;
	date: string;
	description?: string;
	bullets?: string[];
	tags?: string[];
	links: TimelineLink[];
	iconName: TimelineIconName;
	accentColor: string;
};

const ACCENT_CYCLE = [
	'var(--color-peach)',
	'var(--color-blue)',
	'var(--color-green)',
	'var(--color-mauve)',
	'var(--color-teal)',
	'var(--color-sapphire)',
];

/**
 * Maps CMS Experience entries directly into the ordered milestone list rendered on
 * `/experience` and mirrored inside Admin Career Timeline Preview.
 */
export function buildTimelineItems(experiences: Experience[]): TimelineItem[] {
	return experiences.map((ex, index) => {
		const links: TimelineLink[] = [];
		if (ex.repo_url) links.push({ url: ex.repo_url, label: 'Repository' });
		if (ex.certificate_url) links.push({ url: ex.certificate_url, label: 'Certificate' });
		if (ex.recommendation_url) links.push({ url: ex.recommendation_url, label: 'Recommendation' });
		if (ex.related_projects?.length) {
			for (const slug of ex.related_projects) {
				if (slug.trim()) {
					links.push({
						url: `/projects/${slug.trim()}`,
						label: `Project: ${slug.trim()}`,
						isInternal: true,
					});
				}
			}
		}

		const dateRange = ex.end_date
			? `${displayText(ex.start_date)} – ${displayText(ex.end_date)}`
			: `${displayText(ex.start_date)} – Present`;

		return {
			id: `exp-${ex.id}`,
			kind: 'experience',
			title: displayText(ex.role),
			organization: displayText(ex.company),
			badge: ex.employment_type ? displayText(ex.employment_type) : undefined,
			date: dateRange,
			description: ex.description ? displayText(ex.description) : undefined,
			bullets: ex.bullets?.filter(Boolean),
			tags: ex.tags?.filter(Boolean),
			links,
			iconName: index === 0 ? 'code' : 'briefcase',
			accentColor: ACCENT_CYCLE[index % ACCENT_CYCLE.length],
		};
	});
}

export function buildSCurveSvg(nodeCount: number) {
	const segmentHeight = 220;
	const topPad = 40;
	const height = Math.max(240, Math.max(1, nodeCount - 1) * segmentHeight + topPad * 2);

	if (nodeCount <= 1) {
		return {
			height,
			path: `M 140 ${topPad} L 140 ${height - topPad}`,
		};
	}

	const segments: string[] = [`M 140 ${topPad}`];
	for (let i = 0; i < nodeCount - 1; i++) {
		const y1 = topPad + i * segmentHeight;
		const y2 = y1 + segmentHeight;
		const ctrlX = i % 2 === 0 ? 60 : 220;
		const cy1 = y1 + segmentHeight * 0.35;
		const cy2 = y1 + segmentHeight * 0.65;
		segments.push(`C ${ctrlX} ${cy1}, ${ctrlX} ${cy2}, 140 ${y2}`);
	}

	return {
		height,
		path: segments.join(' '),
	};
}
