'use server';

import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { Resend } from 'resend';
import { getExpectedAdminToken, requireAdminAuth } from '@/lib/auth';
import {
	deleteAchievement,
	saveAchievement,
	updateAchievementsOrder,
} from '@/lib/data/achievements';
import {
	deleteCertification,
	saveCertification,
	updateCertificationsOrder,
} from '@/lib/data/certifications';
import { deleteEducation, saveEducation, updateEducationOrder } from '@/lib/data/education';
import { deleteExperience, saveExperience, updateExperienceOrder } from '@/lib/data/experience';
import { deleteFooterLink, saveFooterLink, updateFooterLinksOrder } from '@/lib/data/footer';
import {
	deleteContactMessage,
	markContactMessageRead,
	submitContactMessage,
} from '@/lib/data/messages';
import { getProfile, saveProfile } from '@/lib/data/profile';
import { deleteProject, saveProject, updateProjectsOrder } from '@/lib/data/projects';
import { saveSiteSettings } from '@/lib/data/settings';
import { deleteSkill, saveSkill, updateSkillsOrder } from '@/lib/data/skills';
import {
	approveTestimonial,
	deleteTestimonial,
	updateTestimonialsOrder,
} from '@/lib/data/testimonials';
import { extractGithubUsername, fetchGithubReadme, parseGithubRepoUrl } from '@/lib/github';
import type {
	AboutContent,
	Achievement,
	Certification,
	Education,
	Experience,
	FooterLink,
	Profile,
	Project,
	Skill,
} from '@/types';

// ─── Auth ────────────────────────────────────────────────────────────────────

export async function loginAction(formData: FormData) {
	const code = formData.get('code') as string;
	if (!code || code !== process.env.ADMIN_ACCESS_CODE) {
		redirect('/admin/login?error=1');
	}
	const token = getExpectedAdminToken();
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
		const current = await getProfile();
		data = {
			...data,
			social: {
				...(current?.social ?? {}),
				...data.social,
			},
		};
	}
	await saveProfile(data);
	revalidatePath('/');
	revalidatePath('/about');
	revalidatePath('/contact');
	revalidatePath('/socials');
	revalidatePath('/admin');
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
	if (data.slug) revalidatePath(`/projects/${data.slug}`);
}

export async function deleteProjectAction(id: string) {
	await requireAdminAuth();
	await deleteProject(id);
	revalidatePath('/');
	revalidatePath('/admin');
	revalidatePath('/projects');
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

// ─── Education ───────────────────────────────────────────────────────────────

export async function saveEducationAction(data: Partial<Education>) {
	await requireAdminAuth();
	await saveEducation(data);
	revalidatePath('/');
	revalidatePath('/experience');
	revalidatePath('/admin');
}

export async function deleteEducationAction(id: string) {
	await requireAdminAuth();
	await deleteEducation(id);
	revalidatePath('/');
	revalidatePath('/experience');
	revalidatePath('/admin');
}

export async function updateEducationOrderAction(updates: { id: string; order: number }[]) {
	await requireAdminAuth();
	await updateEducationOrder(updates);
	revalidatePath('/');
	revalidatePath('/experience');
	revalidatePath('/admin');
}

// ─── Certifications ──────────────────────────────────────────────────────────

export async function saveCertificationAction(data: Partial<Certification>) {
	await requireAdminAuth();
	await saveCertification(data);
	revalidatePath('/');
	revalidatePath('/experience');
	revalidatePath('/admin');
}

export async function deleteCertificationAction(id: string) {
	await requireAdminAuth();
	await deleteCertification(id);
	revalidatePath('/');
	revalidatePath('/experience');
	revalidatePath('/admin');
}

export async function updateCertificationsOrderAction(updates: { id: string; order: number }[]) {
	await requireAdminAuth();
	await updateCertificationsOrder(updates);
	revalidatePath('/');
	revalidatePath('/experience');
	revalidatePath('/admin');
}

// ─── Testimonials ─────────────────────────────────────────────────────────────

export async function approveTestimonialAction(id: string) {
	await requireAdminAuth();
	await approveTestimonial(id);
	revalidatePath('/');
	revalidatePath('/admin');
}

export async function deleteTestimonialAction(id: string) {
	await requireAdminAuth();
	await deleteTestimonial(id);
	revalidatePath('/');
	revalidatePath('/admin');
}

export async function updateTestimonialsOrderAction(updates: { id: string; order: number }[]) {
	await requireAdminAuth();
	await updateTestimonialsOrder(updates);
	revalidatePath('/');
	revalidatePath('/admin');
}

export async function addTestimonialAction(data: {
	name: string;
	role: string;
	message: string;
	rating?: number;
	approved?: boolean;
}) {
	await requireAdminAuth();
	const { supabaseAdmin } = await import('@/lib/supabase/server');
	const { error } = await supabaseAdmin.from('testimonials').insert({
		name: data.name,
		role: data.role,
		message: data.message,
		rating: data.rating ?? 5,
		approved: data.approved ?? true,
	});
	if (error) throw error;
	revalidatePath('/');
	revalidatePath('/admin');
}

// ─── Site Settings ───────────────────────────────────────────────────────────

export async function saveSiteSettingsAction(settings: { show_testimonials: boolean }) {
	await requireAdminAuth();
	await saveSiteSettings(settings);
	revalidatePath('/');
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

// ─── Achievements ─────────────────────────────────────────────────────────────

export async function saveAchievementAction(data: Partial<Achievement>) {
	await requireAdminAuth();
	await saveAchievement(data);
	revalidatePath('/');
	revalidatePath('/experience');
	revalidatePath('/admin');
}

export async function deleteAchievementAction(id: string) {
	await requireAdminAuth();
	await deleteAchievement(id);
	revalidatePath('/');
	revalidatePath('/experience');
	revalidatePath('/admin');
}

export async function updateAchievementsOrderAction(updates: { id: string; order: number }[]) {
	await requireAdminAuth();
	await updateAchievementsOrder(updates);
	revalidatePath('/');
	revalidatePath('/experience');
	revalidatePath('/admin');
}

// ─── Media Upload ────────────────────────────────────────────────────────────

export async function uploadMediaAction(formData: FormData) {
	await requireAdminAuth();
	const file = formData.get('file') as File;
	if (!file) throw new Error('No file provided');

	const fileExt = file.name.split('.').pop();
	const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;

	const { getSupabaseAdmin } = await import('@/lib/supabase/server');
	const adminClient = getSupabaseAdmin();

	let { error } = await adminClient.storage.from('portfolio_media').upload(fileName, file, {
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
		const retry = await adminClient.storage.from('portfolio_media').upload(fileName, file, {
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

		const res = await fetch(`https://api.github.com/repos/${owner}/${repo}`);
		if (!res.ok) throw new Error('Failed to fetch repo');

		const data = await res.json();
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
	return fetchGithubReadme(parsed.owner, parsed.repo);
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

		const res = await fetch(
			`https://api.github.com/users/${encodeURIComponent(user)}/repos?sort=updated&per_page=100`,
			{
				headers: {
					Accept: 'application/vnd.github.v3+json',
					'User-Agent': 'Portfolio-CMS',
				},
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
}) {
	// 1. Honeypot check — silently reject bot submissions
	if (data.website) {
		// Return silently so bots don't know they were blocked
		return;
	}

	// 2. Server-side validation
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

	// 3. Persist to Supabase Database (Guaranteed delivery/archive)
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

	// 4. Dispatch Discord Webhook if configured (Instant phone/desktop alert)
	const discordWebhookUrl = process.env.DISCORD_WEBHOOK_URL;
	if (discordWebhookUrl?.startsWith('http')) {
		try {
			await fetch(discordWebhookUrl, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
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

	// 5. Optional email dispatch via Resend (if credentials are provided)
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
			'Message delivery service is temporarily unreachable. Please email directly at harshilp1234@gmail.com.',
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
