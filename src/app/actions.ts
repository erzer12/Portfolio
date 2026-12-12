'use server';

import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { Resend } from 'resend';
import { createAdminSessionToken, requireAdminAuth, verifyAdminPasscode } from '@/lib/auth';
import { deleteExperience, saveExperience, updateExperienceOrder } from '@/lib/data/experience';
import { deleteFooterLink, saveFooterLink, updateFooterLinksOrder } from '@/lib/data/footer';
import {
	deleteContactMessage,
	markContactMessageRead,
	submitContactMessage,
} from '@/lib/data/messages';
import { getProfile, saveProfile } from '@/lib/data/profile';
import { deleteProject, saveProject, updateProjectsOrder } from '@/lib/data/projects';
import { deleteSkill, saveSkill, updateSkillsOrder } from '@/lib/data/skills';
import { DEFAULT_PROFILE } from '@/lib/defaults';
import {
	extractGithubUsername,
	fetchGithubReadme,
	fetchGithubRepoMetadata,
	parseGithubRepoUrl,
} from '@/lib/github';
import { checkRateLimit, verifyTurnstileToken } from '@/lib/rate-limit';
import { sanitizeSvg } from '@/lib/sanitize';
import type { AboutContent, Experience, FooterLink, Profile, Project, Skill } from '@/types';

const ALLOWED_UPLOAD_MIME_EXTENSIONS: Record<string, string> = {
	'image/jpeg': 'jpg',
	'image/png': 'png',
	'image/webp': 'webp',
	'image/gif': 'gif',
	'image/avif': 'avif',
	'image/svg+xml': 'svg',
	'application/pdf': 'pdf',
};

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10MB

// ─── Auth ────────────────────────────────────────────────────────────────────

export async function loginAction(formData: FormData) {
	const rateLimit = await checkRateLimit('admin-login', {
		limit: 5,
		windowMs: 15 * 60 * 1000,
	});
	if (!rateLimit.allowed) {
		redirect('/admin/login?error=rate_limit');
	}

	const code = formData.get('code');
	if (typeof code !== 'string' || !verifyAdminPasscode(code)) {
		redirect('/admin/login?error=1');
	}
	const token = createAdminSessionToken();
	const cookieStore = await cookies();
	cookieStore.set('admin_token', token, {
		httpOnly: true,
		secure: process.env.NODE_ENV === 'production',
		sameSite: 'strict',
		maxAge: 60 * 60 * 24 * 7, // 7 days
		path: '/',
	});
	redirect('/admin');
}

export async function logoutAction() {
	const cookieStore = await cookies();
	cookieStore.delete('admin_token');
	redirect('/admin/login');
}

// ─── Profile ─────────────────────────────────────────────────────────────────

export async function saveProfileAction(data: Partial<Profile>) {
	await requireAdminAuth();
	if (data.social) {
		const sanitizedAffiliations = data.social.affiliations?.map((aff) => ({
			...aff,
			icon_svg: aff.icon_svg ? sanitizeSvg(aff.icon_svg) : aff.icon_svg,
		}));
		const current = await getProfile();
		data = {
			...data,
			social: {
				...(current?.social ?? {}),
				...data.social,
				...(sanitizedAffiliations ? { affiliations: sanitizedAffiliations } : {}),
			},
		};
	}
	await saveProfile(data);
	revalidatePath('/');
	revalidatePath('/about');
	revalidatePath('/contact');
	revalidatePath('/socials');
	revalidatePath('/admin');
	revalidatePath('/opengraph-image');
	revalidatePath('/twitter-image');
}

export async function saveAboutAction(about: AboutContent) {
	await requireAdminAuth();
	const current = await getProfile();
	await saveProfile({
		social: {
			...(current?.social ?? {}),
			about,
		},
	});
	revalidatePath('/');
	revalidatePath('/about');
	revalidatePath('/admin');
}

// ─── Projects ────────────────────────────────────────────────────────────────

export async function saveProjectAction(data: Partial<Project>) {
	await requireAdminAuth();
	// Sanitize slug: trim whitespace and normalize to lowercase kebab-case
	if (data.slug) {
		data.slug = data.slug.trim().toLowerCase().replace(/\s+/g, '-');
	}
	await saveProject(data);
	revalidatePath('/');
	revalidatePath('/admin');
	revalidatePath('/projects');
	revalidatePath('/projects/[slug]', 'page');
	revalidatePath('/sitemap.xml');
	if (data.slug) revalidatePath(`/projects/${data.slug}`);
}

export async function deleteProjectAction(id: string) {
	await requireAdminAuth();
	await deleteProject(id);
	revalidatePath('/');
	revalidatePath('/admin');
	revalidatePath('/projects');
	revalidatePath('/projects/[slug]', 'page');
	revalidatePath('/sitemap.xml');
}

export async function updateProjectsOrderAction(updates: { id: string; order: number }[]) {
	await requireAdminAuth();
	await updateProjectsOrder(updates);
	revalidatePath('/');
	revalidatePath('/admin');
	revalidatePath('/projects');
}

// ─── Skills ──────────────────────────────────────────────────────────────────

export async function saveSkillAction(data: Partial<Skill>) {
	await requireAdminAuth();
	await saveSkill(data);
	revalidatePath('/');
	revalidatePath('/experience');
	revalidatePath('/admin');
}

export async function deleteSkillAction(id: string) {
	await requireAdminAuth();
	await deleteSkill(id);
	revalidatePath('/');
	revalidatePath('/experience');
	revalidatePath('/admin');
}

export async function updateSkillsOrderAction(updates: { id: string; order: number }[]) {
	await requireAdminAuth();
	await updateSkillsOrder(updates);
	revalidatePath('/');
	revalidatePath('/experience');
	revalidatePath('/admin');
}

// ─── Experience ──────────────────────────────────────────────────────────────

export async function saveExperienceAction(data: Partial<Experience>) {
	await requireAdminAuth();
	await saveExperience(data);
	revalidatePath('/');
	revalidatePath('/experience');
	revalidatePath('/admin');
}

export async function deleteExperienceAction(id: string) {
	await requireAdminAuth();
	await deleteExperience(id);
	revalidatePath('/');
	revalidatePath('/experience');
	revalidatePath('/admin');
}

export async function updateExperienceOrderAction(updates: { id: string; order: number }[]) {
	await requireAdminAuth();
	await updateExperienceOrder(updates);
	revalidatePath('/');
	revalidatePath('/experience');
	revalidatePath('/admin');
}

// ─── Footer Links ────────────────────────────────────────────────────────────

export async function saveFooterLinkAction(data: Partial<FooterLink>) {
	await requireAdminAuth();
	await saveFooterLink(data);
	revalidatePath('/', 'layout');
	revalidatePath('/socials');
	revalidatePath('/admin');
}

export async function deleteFooterLinkAction(id: string) {
	await requireAdminAuth();
	await deleteFooterLink(id);
	revalidatePath('/', 'layout');
	revalidatePath('/socials');
	revalidatePath('/admin');
}

export async function updateFooterLinksOrderAction(updates: { id: string; order: number }[]) {
	await requireAdminAuth();
	await updateFooterLinksOrder(updates);
	revalidatePath('/', 'layout');
	revalidatePath('/socials');
	revalidatePath('/admin');
}

// ─── Media Upload ────────────────────────────────────────────────────────────

export async function uploadMediaAction(formData: FormData) {
	await requireAdminAuth();
	const file = formData.get('file');
	if (!(file instanceof File)) throw new Error('No file provided');
	if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
		throw new Error('File must be between 1 byte and 10MB.');
	}

	const fileExt = ALLOWED_UPLOAD_MIME_EXTENSIONS[file.type];
	if (!fileExt) {
		throw new Error('Unsupported file type. Upload JPEG, PNG, WebP, GIF, AVIF, SVG, or PDF.');
	}

	let uploadBody: File | Buffer = file;
	if (file.type === 'image/svg+xml') {
		const rawSvg = await file.text();
		const cleanedSvg = sanitizeSvg(rawSvg);
		if (!cleanedSvg) throw new Error('Invalid or unsafe SVG content.');
		uploadBody = Buffer.from(cleanedSvg, 'utf8');
	}

	const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;

	const { getSupabaseAdmin } = await import('@/lib/supabase/server');
	const adminClient = getSupabaseAdmin();

	let { error } = await adminClient.storage.from('portfolio_media').upload(fileName, uploadBody, {
		contentType: file.type,
		cacheControl: '3600',
		upsert: false,
	});

	// If the bucket doesn't exist yet, auto-create it as public and retry
	if (
		error &&
		(error.message?.toLowerCase().includes('not found') ||
			(error as { statusCode?: string }).statusCode === '404')
	) {
		await adminClient.storage.createBucket('portfolio_media', { public: true });
		const retry = await adminClient.storage.from('portfolio_media').upload(fileName, uploadBody, {
			contentType: file.type,
			cacheControl: '3600',
			upsert: false,
		});
		error = retry.error;
	}

	if (error) throw error;

	const { data: publicUrlData } = adminClient.storage
		.from('portfolio_media')
		.getPublicUrl(fileName);

	return publicUrlData.publicUrl;
}

// ─── GitHub Import ───────────────────────────────────────────────────────────

export async function fetchGithubRepoAction(url: string) {
	await requireAdminAuth();
	try {
		const parsed = parseGithubRepoUrl(url);
		if (!parsed) throw new Error('Invalid GitHub URL');
		const { owner, repo } = parsed;

		const data = await fetchGithubRepoMetadata(owner, repo);
		let readme = '';
		try {
			readme = await fetchGithubReadme(owner, repo, data.default_branch || 'main');
		} catch {
			// README is optional; ignore if repo has no README.md
		}

		return {
			title: data.name,
			description: data.description || '',
			tags: data.topics || [],
			language: data.language,
			live: data.homepage || '',
			github: url,
			readme,
		};
	} catch (error) {
		const message = error instanceof Error ? error.message : 'Unknown repository fetch error';
		throw new Error(message);
	}
}

export async function fetchGithubReadmeAction(url: string): Promise<string> {
	await requireAdminAuth();
	const parsed = parseGithubRepoUrl(url);
	if (!parsed) throw new Error('Enter a valid GitHub repository URL first.');
	let defaultBranch = 'main';
	try {
		const meta = await fetchGithubRepoMetadata(parsed.owner, parsed.repo);
		if (meta?.default_branch) defaultBranch = meta.default_branch;
	} catch {
		// fall back to main
	}
	return fetchGithubReadme(parsed.owner, parsed.repo, defaultBranch);
}

export type GithubRepoSummary = {
	id: number;
	name: string;
	full_name: string;
	description: string;
	html_url: string;
	homepage?: string;
	language?: string;
	topics: string[];
	stargazers_count: number;
	updated_at: string;
};

type RawGithubRepo = {
	id: number;
	name: string;
	full_name: string;
	description: string | null;
	html_url: string;
	homepage?: string | null;
	language?: string | null;
	topics?: string[];
	stargazers_count?: number;
	updated_at?: string;
};

export async function fetchUserGithubReposAction(username?: string): Promise<GithubRepoSummary[]> {
	await requireAdminAuth();
	try {
		let user = username?.trim();
		if (!user) {
			const profile = await getProfile();
			user = extractGithubUsername(profile?.social?.github);
		}

		const ghToken = process.env.GITHUB_TOKEN?.trim();
		const headers: Record<string, string> = {
			Accept: 'application/vnd.github.v3+json',
			'User-Agent': 'Portfolio-CMS',
		};
		if (ghToken) headers.Authorization = `Bearer ${ghToken}`;

		const res = await fetch(
			`https://api.github.com/users/${encodeURIComponent(user)}/repos?sort=updated&per_page=100`,
			{
				headers,
				next: { revalidate: 60 },
			},
		);

		if (!res.ok) {
			if (res.status === 404) {
				throw new Error(`GitHub user "${user}" was not found.`);
			}
			if (res.status === 403) {
				throw new Error('GitHub API rate limit reached. Please import by direct URL.');
			}
			throw new Error(`GitHub API responded with error (${res.status})`);
		}

		const data = await res.json();
		if (!Array.isArray(data)) return [];

		return (data as RawGithubRepo[]).map((repo) => ({
			id: repo.id,
			name: repo.name,
			full_name: repo.full_name,
			description: repo.description || '',
			html_url: repo.html_url,
			homepage: repo.homepage || '',
			language: repo.language || '',
			topics: Array.isArray(repo.topics) ? repo.topics : [],
			stargazers_count: repo.stargazers_count || 0,
			updated_at: repo.updated_at || '',
		}));
	} catch (error) {
		const message = error instanceof Error ? error.message : 'Unknown repository fetch error';
		throw new Error(message);
	}
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function sendContactEmailAction(data: {
	name: string;
	email: string;
	message: string;
	/** Honeypot: must be empty. Bots fill this; humans never see it. */
	website?: string;
	/** Client-measured interaction duration in ms to reject instant scripted submits (< 1s). */
	elapsedMs?: number;
	/** Cloudflare Turnstile verification token (checked when TURNSTILE_SECRET_KEY is set). */
	turnstileToken?: string;
}) {
	// 1. Honeypot check — silently reject bot submissions
	if (data.website) {
		// Return silently so bots don't know they were blocked
		return;
	}

	// 2. Minimum form interaction timing check (uses client-side elapsed delta so clock skew cannot trigger false positives)
	if (typeof data.elapsedMs === 'number' && data.elapsedMs >= 0 && data.elapsedMs < 1000) {
		return;
	}

	// 3. Per-IP sliding rate limit before hitting DB, Discord, or Resend
	const rateLimit = await checkRateLimit('contact-submit', {
		limit: 3,
		windowMs: 10 * 60 * 1000,
	});
	if (!rateLimit.allowed) {
		throw new Error(
			`Too many messages sent recently. Please wait ${rateLimit.retryAfterSeconds}s or email directly at ${DEFAULT_PROFILE.email}.`,
		);
	}

	// 4. Optional Cloudflare Turnstile verification
	const turnstileValid = await verifyTurnstileToken(data.turnstileToken);
	if (!turnstileValid) {
		throw new Error('Verification check failed. Please refresh the widget and try again.');
	}

	// 5. Server-side validation
	if (
		!data.name ||
		typeof data.name !== 'string' ||
		data.name.trim().length === 0 ||
		data.name.length > 100
	) {
		throw new Error('Name must be between 1 and 100 characters.');
	}

	if (
		!data.email ||
		typeof data.email !== 'string' ||
		data.email.trim().length === 0 ||
		data.email.length > 254 ||
		!EMAIL_REGEX.test(data.email)
	) {
		throw new Error('Please enter a valid email address.');
	}

	if (
		!data.message ||
		typeof data.message !== 'string' ||
		data.message.trim().length === 0 ||
		data.message.length > 5000
	) {
		throw new Error('Message must be between 1 and 5000 characters.');
	}

	const trimmedName = data.name.trim();
	const trimmedEmail = data.email.trim();
	const trimmedMessage = data.message.trim();

	// 6. Persist to Supabase Database (Guaranteed delivery/archive)
	let delivered = false;
	try {
		await submitContactMessage({
			name: trimmedName,
			email: trimmedEmail,
			message: trimmedMessage,
		});
		revalidatePath('/admin');
		delivered = true;
	} catch (dbError) {
		console.error('Failed to store contact message in Supabase:', dbError);
	}

	// 7. Dispatch Discord Webhook if configured (Instant phone/desktop alert)
	const discordWebhookUrl = process.env.DISCORD_WEBHOOK_URL;
	if (discordWebhookUrl?.startsWith('http')) {
		try {
			await fetch(discordWebhookUrl, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					allowed_mentions: { parse: [] },
					embeds: [
						{
							title: '📬 New Portfolio Contact Submission',
							color: 0xc9a24b, // Warm brass accent
							fields: [
								{ name: 'Sender', value: trimmedName, inline: true },
								{ name: 'Email', value: trimmedEmail, inline: true },
								{ name: 'Message', value: trimmedMessage },
							],
							footer: { text: 'Portfolio Contact Form' },
							timestamp: new Date().toISOString(),
						},
					],
				}),
			});
			delivered = true;
		} catch (webhookErr) {
			console.error('Discord webhook notification failed:', webhookErr);
		}
	}

	// 8. Optional email dispatch via Resend (if credentials are provided)
	const apiKey = process.env.RESEND_API_KEY;
	const emailTo = process.env.EMAIL_TO;

	if (
		apiKey &&
		apiKey !== 'your-resend-key-here' &&
		emailTo &&
		emailTo !== 'your-recipient-email-here'
	) {
		try {
			const resend = new Resend(apiKey);
			const emailFrom = process.env.EMAIL_FROM || 'onboarding@resend.dev';
			const cleanName = trimmedName.replace(/["\\]/g, '');
			const fromField = `New Contact "${cleanName}" <${emailFrom}>`;

			await resend.emails.send({
				from: fromField,
				to: emailTo,
				subject: `New Contact from ${trimmedName} via Portfolio`,
				text: `Name: ${trimmedName}\nEmail: ${trimmedEmail}\n\nMessage:\n${trimmedMessage}`,
			});
			delivered = true;
		} catch (resendError) {
			console.warn('Resend email delivery skipped/failed:', resendError);
		}
	}

	if (!delivered) {
		throw new Error(
			`Message delivery service is temporarily unreachable. Please email directly at ${DEFAULT_PROFILE.email}.`,
		);
	}
}

// ─── Contact Messages Management (Admin) ──────────────────────

export async function markContactMessageReadAction(id: string, read: boolean) {
	await requireAdminAuth();
	await markContactMessageRead(id, read);
	revalidatePath('/admin');
}

export async function deleteContactMessageAction(id: string) {
	await requireAdminAuth();
	await deleteContactMessage(id);
	revalidatePath('/admin');
}
