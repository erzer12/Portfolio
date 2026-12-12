import type { Metadata } from 'next';
import { DEFAULT_PROFILE } from '@/lib/defaults';

export const SITE_URL = (
	process.env.NEXT_PUBLIC_SITE_URL?.trim() || 'https://harshilp12.vercel.app'
).replace(/\/$/, '');

type PageMetadataInput = {
	title: string;
	description: string;
	path: string;
	image?: string;
	type?: 'website' | 'article' | 'profile';
	siteName?: string;
};

/**
 * Builds consistent per-route Metadata with an explicit canonical URL and
 * route-scoped Open Graph / Twitter metadata so subpages never inherit `/`.
 */
export function buildPageMetadata({
	title,
	description,
	path,
	image,
	type = 'website',
	siteName = `${DEFAULT_PROFILE.name} Portfolio`,
}: PageMetadataInput): Metadata {
	const normalizedPath = path.startsWith('/') ? path : `/${path}`;
	const images = image
		? [
				{
					url: image,
					width: 1200,
					height: 630,
					alt: title,
				},
			]
		: undefined;

	return {
		title,
		description,
		alternates: {
			canonical: normalizedPath,
		},
		openGraph: {
			title,
			description,
			url: normalizedPath,
			siteName,
			locale: 'en_IN',
			type,
			...(images ? { images } : {}),
		},
		twitter: {
			card: 'summary_large_image',
			title,
			description,
			...(image ? { images: [image] } : {}),
		},
	};
}
