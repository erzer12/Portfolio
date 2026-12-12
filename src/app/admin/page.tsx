import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { isAdminAuthenticated } from '@/lib/auth';
import { getExperience } from '@/lib/data/experience';
import { getFooterLinks } from '@/lib/data/footer';
import { getContactMessages } from '@/lib/data/messages';
import { getProfile } from '@/lib/data/profile';
import { getProjects } from '@/lib/data/projects';
import { getSkills } from '@/lib/data/skills';
import { AdminShell } from './_components/AdminShell';

export const metadata: Metadata = {
	title: 'Admin CMS',
	robots: { index: false, follow: false },
};

export default async function AdminPage() {
	const authed = await isAdminAuthenticated();
	if (!authed) redirect('/admin/login');

	const [profile, projects, skills, experience, footerLinks, messages] = await Promise.all([
		getProfile(),
		getProjects(),
		getSkills(),
		getExperience(),
		getFooterLinks(),
		getContactMessages(),
	]);

	return (
		<main className="min-h-screen bg-base text-text selection:bg-surface1 selection:text-accent font-mono">
			<AdminShell
				profile={profile}
				projects={projects}
				skills={skills}
				experience={experience}
				footerLinks={footerLinks}
				messages={messages}
			/>
		</main>
	);
}
