import type { MetadataRoute } from 'next';
import { getProjects } from '@/lib/data/projects';
import { SITE_URL } from '@/lib/seo';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
	const projects = await getProjects();

	const projectUrls: MetadataRoute.Sitemap = projects.map((project) => ({
		url: `${SITE_URL}/projects/${project.slug}`,
		lastModified: project.created_at ? new Date(project.created_at) : undefined,
		changeFrequency: 'monthly',
		priority: 0.8,
	}));

	return [
		{
			url: SITE_URL,
			changeFrequency: 'weekly',
			priority: 1.0,
		},
		{
			url: `${SITE_URL}/about`,
			changeFrequency: 'monthly',
			priority: 0.9,
		},
		{
			url: `${SITE_URL}/projects`,
			changeFrequency: 'weekly',
			priority: 0.9,
		},
		{
			url: `${SITE_URL}/experience`,
			changeFrequency: 'monthly',
			priority: 0.8,
		},
		{
			url: `${SITE_URL}/contact`,
			changeFrequency: 'monthly',
			priority: 0.7,
		},
		{
			url: `${SITE_URL}/socials`,
			changeFrequency: 'monthly',
			priority: 0.7,
		},
		...projectUrls,
	];
}
