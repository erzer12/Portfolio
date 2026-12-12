/**
 * Strips script execution vectors and dangerous URIs from admin-supplied inline SVG markup.
 */
export function sanitizeSvg(raw?: string | null): string {
	const trimmed = raw?.trim();
	if (!trimmed || !/^<svg[\s>]/i.test(trimmed)) return '';

	return trimmed
		.replace(/<script[\s\S]*?<\/script>/gi, '')
		.replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '')
		.replace(/<(iframe|object|embed|meta|link)\b[\s\S]*?(?:<\/\1>|\/?>)/gi, '')
		.replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
		.replace(
			/\s(href|xlink:href|src)\s*=\s*(?:"\s*(?:javascript|vbscript|data:text\/html|data:image\/svg\+xml)[^"]*"|'\s*(?:javascript|vbscript|data:text\/html|data:image\/svg\+xml)[^']*')/gi,
			'',
		);
}
