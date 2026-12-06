export type Affiliation = {
	id: string;
	title: string;
	status?: string;
	role: string;
	details: string;
	logo_url?: string;
	icon_svg?: string;
	website?: string;
	date_range?: string;
};

export type AboutGalleryImage = {
	url: string;
	alt: string;
};

export type AboutSection = {
	id: string;
	title: string;
	content?: string;
	images?: AboutGalleryImage[];
};

export type AboutContent = {
	heading?: string;
	avatar_url?: string;
	bio_markdown?: string;
	sections?: AboutSection[];
};

export type Profile = {
	id: string;
	name: string;
	tagline: string;
	summary: string;
	location: string;
	email: string;
	resume?: string;
	social: {
		github?: string;
		linkedin?: string;
		twitter?: string;
		x?: string;
		instagram?: string;
		socials_subtitle?: string;
		availability_status?: string;
		availability_note?: string;
		affiliations?: Affiliation[];
		about?: AboutContent;
	};
};

export type Project = {
	id: string;
	title: string;
	slug: string;
	description: string;
	long_description?: string;
	image?: string;
	tags: string[];
	github?: string;
	live?: string;
	category?: string;
	date?: string;
	featured: boolean;
	order: number;
	created_at: string;
};

export type Skill = {
	id: string;
	category: string;
	skills: string[];
	order: number;
};

export type Experience = {
	id: string;
	company: string;
	role: string;
	employment_type?: string;
	start_date: string;
	end_date?: string;
	description: string;
	bullets: string[];
	tags: string[];
	certificate_url?: string;
	recommendation_url?: string;
	repo_url?: string;
	related_projects: string[];
	order: number;
};

export type FooterLink = {
	id: string;
	category: string;
	label: string;
	url: string;
	order: number;
};

export type ContactMessage = {
	id: string;
	name: string;
	email: string;
	message: string;
	read: boolean;
	created_at: string;
};
