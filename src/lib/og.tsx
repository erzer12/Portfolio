import { ImageResponse } from 'next/og';
import { getProfile } from '@/lib/data/profile';
import { DEFAULT_PROFILE } from '@/lib/defaults';
import { SITE_URL } from '@/lib/seo';

export const OG_IMAGE_SIZE = { width: 1200, height: 630 };
export const OG_IMAGE_CONTENT_TYPE = 'image/png';

/**
 * Generates the branded Catppuccin-styled 1200x630 Open Graph / Twitter card image.
 */
export async function renderDefaultOgImage() {
	let name: string = DEFAULT_PROFILE.name;
	let tagline: string = DEFAULT_PROFILE.tagline;
	let location: string = DEFAULT_PROFILE.location;
	let status: string = DEFAULT_PROFILE.availabilityStatus;

	try {
		const profile = await getProfile();
		if (profile?.name?.trim()) name = profile.name.trim();
		if (profile?.tagline?.trim()) tagline = profile.tagline.trim();
		if (profile?.location?.trim()) location = profile.location.trim();
		if (profile?.social?.availability_status?.trim()) {
			status = profile.social.availability_status.trim();
		}
	} catch {
		// Fall back cleanly to DEFAULT_PROFILE if database is unreachable during build
	}

	const host = SITE_URL.replace(/^https?:\/\//, '');

	return new ImageResponse(
		<div
			style={{
				width: '100%',
				height: '100%',
				display: 'flex',
				flexDirection: 'column',
				justifyContent: 'space-between',
				padding: '64px',
				backgroundColor: '#1e1e2e',
				color: '#cdd6f4',
				fontFamily: 'monospace',
				border: '2px solid #313244',
			}}
		>
			{/* Top header bar */}
			<div
				style={{
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'space-between',
					width: '100%',
				}}
			>
				<div
					style={{
						display: 'flex',
						alignItems: 'center',
						gap: '14px',
					}}
				>
					<div
						style={{
							width: '44px',
							height: '44px',
							borderRadius: '12px',
							backgroundColor: '#313244',
							border: '1px solid #fab387',
							color: '#fab387',
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'center',
							fontSize: '20px',
							fontWeight: 700,
						}}
					>
						HP
					</div>
					<span style={{ fontSize: '20px', color: '#a6adc8' }}>{host}</span>
				</div>

				<div
					style={{
						display: 'flex',
						alignItems: 'center',
						gap: '10px',
						padding: '10px 18px',
						borderRadius: '999px',
						backgroundColor: '#181825',
						border: '1px solid #313244',
						color: '#a6e3a1',
						fontSize: '18px',
					}}
				>
					<div
						style={{
							width: '10px',
							height: '10px',
							borderRadius: '999px',
							backgroundColor: '#a6e3a1',
						}}
					/>
					<span>{status}</span>
				</div>
			</div>

			{/* Centerpiece */}
			<div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
				<div style={{ fontSize: '68px', fontWeight: 700, color: '#cdd6f4', lineHeight: 1.1 }}>
					{name}
				</div>
				<div style={{ fontSize: '32px', color: '#fab387', fontWeight: 600 }}>{tagline}</div>
			</div>

			{/* Footer metadata */}
			<div
				style={{
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'space-between',
					paddingTop: '28px',
					borderTop: '1px solid #313244',
					fontSize: '22px',
					color: '#a6adc8',
				}}
			>
				<span>{location}</span>
				<span style={{ color: '#fab387' }}>Projects · Experience · Case Studies</span>
			</div>
		</div>,
		{ ...OG_IMAGE_SIZE },
	);
}
