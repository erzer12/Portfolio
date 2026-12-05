export type MarkdownHeading = {
	level: number;
	text: string;
	id: string;
};

/**
 * Convert heading text into a clean URL-safe anchor ID.
 */
export function slugifyHeading(text: string): string {
	return text
		.toLowerCase()
		.replace(/[^\w\s-]/g, '')
		.trim()
		.replace(/\s+/g, '-');
}

/**
 * Extract h1–h3 headings from Markdown (ignoring fenced code blocks)
 * to populate a Table of Contents in the Sticky Spec Rail.
 */
export function extractMarkdownHeadings(markdown: string): MarkdownHeading[] {
	if (!markdown) return [];
	const headings: MarkdownHeading[] = [];
	const lines = markdown.split(/\r?\n/);
	let inCodeBlock = false;
	const seenIds = new Map<string, number>();

	for (const line of lines) {
		const trimmed = line.trim();
		if (trimmed.startsWith('```') || trimmed.startsWith('~~~')) {
			inCodeBlock = !inCodeBlock;
			continue;
		}
		if (inCodeBlock) continue;

		const match = trimmed.match(/^(#{1,3})\s+(.+)$/);
		if (!match) continue;

		const level = match[1].length;
		// Strip inline markdown formatting like **bold**, `code`, [link](url)
		const rawText = match[2]
			.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
			.replace(/[*_`~]/g, '')
			.trim();
		if (!rawText) continue;

		const baseId = slugifyHeading(rawText);
		const count = seenIds.get(baseId) ?? 0;
		seenIds.set(baseId, count + 1);
		const id = count === 0 ? baseId : `${baseId}-${count}`;

		headings.push({ level, text: rawText, id });
	}

	return headings;
}
