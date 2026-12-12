import { ImageResponse } from 'next/og';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

export default function AppleIcon() {
	return new ImageResponse(
		<div
			style={{
				width: '100%',
				height: '100%',
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'center',
				backgroundColor: '#1e1e2e',
				borderRadius: '38px',
				border: '6px solid #fab387',
				color: '#cdd6f4',
				fontSize: '82px',
				fontWeight: 700,
				fontFamily: 'monospace',
			}}
		>
			HP
		</div>,
		{ ...size },
	);
}
