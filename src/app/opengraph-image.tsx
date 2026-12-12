import { OG_IMAGE_CONTENT_TYPE, OG_IMAGE_SIZE, renderDefaultOgImage } from '@/lib/og';

export const alt = 'Harshil P — Portfolio';
export const size = OG_IMAGE_SIZE;
export const contentType = OG_IMAGE_CONTENT_TYPE;
export const revalidate = 3600;

export default async function OpenGraphImage() {
	return renderDefaultOgImage();
}
