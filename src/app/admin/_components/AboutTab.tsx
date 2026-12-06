'use client';

import {
	ChevronDown,
	ChevronUp,
	FileText,
	ImagePlus,
	Loader2,
	Mail,
	Pencil,
	Plus,
	Save,
	Trash2,
	X,
} from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useTransition } from 'react';
import { FaGithub, FaLinkedin } from 'react-icons/fa6';
import { saveAboutAction } from '@/app/actions';
import { AboutMarkdown } from '@/components/about/AboutMarkdown';
import { FileUpload } from '@/components/ui/FileUpload';
import { resolveAboutContent } from '@/lib/about';
import { DEFAULT_PROFILE } from '@/lib/defaults';
import { ensureExternalUrl } from '@/lib/utils';
import type { AboutGalleryImage, AboutSection, Profile } from '@/types';
import {
	AdminCard,
	AdminField,
	AdminSectionToolbar,
	LivePreviewFrame,
} from './shared/AdminPrimitives';
import { ConfirmDeleteModal } from './shared/ConfirmDeleteModal';
import { useAdminToast } from './shared/ToastProvider';

type Props = {
	profile: Profile | null;
};

export function AboutTab({ profile }: Props) {
	const router = useRouter();
	const resolved = resolveAboutContent(profile);
	const { showToast } = useAdminToast();
	const [isPending, startTransition] = useTransition();
	const [showPreview, setShowPreview] = useState(true);

	const [heading, setHeading] = useState(resolved.heading);
	const [avatarUrl, setAvatarUrl] = useState(resolved.avatar_url);
	const [bioMarkdown, setBioMarkdown] = useState(resolved.bio_markdown);
	const [sections, setSections] = useState<AboutSection[]>(resolved.sections);

	useEffect(() => {
		const next = resolveAboutContent(profile);
		setHeading(next.heading);
		setAvatarUrl(next.avatar_url);
		setBioMarkdown(next.bio_markdown);
		setSections(next.sections);
	}, [profile]);

	const [isAddingSection, setIsAddingSection] = useState(false);
	const [editingSectionId, setEditingSectionId] = useState<string | null>(null);
	const [deleteSectionTarget, setDeleteSectionTarget] = useState<AboutSection | null>(null);
	const [sectionForm, setSectionForm] = useState<AboutSection>({
		id: '',
		title: '',
		content: '',
		images: [],
	});
	const [newImgUrl, setNewImgUrl] = useState('');
	const [newImgAlt, setNewImgAlt] = useState('');

	function handleStartAddSection() {
		setEditingSectionId(null);
		setIsAddingSection(true);
		setSectionForm({ id: `sec-${Date.now()}`, title: '', content: '', images: [] });
		setNewImgUrl('');
		setNewImgAlt('');
	}

	function handleEditSection(sec: AboutSection) {
		setIsAddingSection(false);
		setEditingSectionId(sec.id);
		setSectionForm({
			id: sec.id,
			title: sec.title,
			content: sec.content ?? '',
			images: sec.images ? sec.images.map((img) => ({ ...img })) : [],
		});
		setNewImgUrl('');
		setNewImgAlt('');
	}

	function handleAddGalleryImage(url: string, alt = '') {
		const trimmed = url.trim();
		if (!trimmed) return;
		const nextImg: AboutGalleryImage = { url: trimmed, alt: alt.trim() };
		setSectionForm((prev) => ({ ...prev, images: [...(prev.images ?? []), nextImg] }));
		setNewImgUrl('');
		setNewImgAlt('');
	}

	function handleSaveSection() {
		if (!sectionForm.title.trim()) return;
		const cleaned: AboutSection = {
			id: sectionForm.id || `sec-${Date.now()}`,
			title: sectionForm.title.trim(),
			content: sectionForm.content?.trim() || '',
			images: (sectionForm.images ?? []).filter((img) => img.url.trim().length > 0),
		};

		if (editingSectionId) {
			setSections((prev) => prev.map((sec) => (sec.id === editingSectionId ? cleaned : sec)));
		} else {
			setSections((prev) => [...prev, cleaned]);
		}

		setIsAddingSection(false);
		setEditingSectionId(null);
	}

	function handleConfirmDeleteSection() {
		if (!deleteSectionTarget) return;
		const id = deleteSectionTarget.id;
		setSections((prev) => prev.filter((sec) => sec.id !== id));
		if (editingSectionId === id) {
			setEditingSectionId(null);
			setIsAddingSection(false);
		}
		setDeleteSectionTarget(null);
	}

	function handleMoveSection(index: number, direction: 'up' | 'down') {
		const target = direction === 'up' ? index - 1 : index + 1;
		if (target < 0 || target >= sections.length) return;
		setSections((prev) => {
			const copy = [...prev];
			const [moved] = copy.splice(index, 1);
			copy.splice(target, 0, moved);
			return copy;
		});
	}

	function handleSubmit(e: React.FormEvent) {
		e.preventDefault();
		startTransition(async () => {
			try {
				await saveAboutAction({
					heading: heading.trim() || 'About Me',
					avatar_url: avatarUrl.trim(),
					bio_markdown: bioMarkdown.trim(),
					sections,
				});
				showToast('/about page updated and published.', 'success');
				router.refresh();
			} catch {
				showToast('Failed to update /about page.', 'error');
			}
		});
	}

	const displayName = profile?.name?.trim() || DEFAULT_PROFILE.name;
	const email = profile?.email?.trim() || DEFAULT_PROFILE.email;
	const github = ensureExternalUrl(profile?.social?.github || DEFAULT_PROFILE.github);
	const linkedin = ensureExternalUrl(profile?.social?.linkedin || DEFAULT_PROFILE.linkedin);
	const initials = displayName
		.split(/\s+/)
		.map((part) => part[0])
		.filter(Boolean)
		.slice(0, 2)
		.join('')
		.toUpperCase();

	return (
		<div className="space-y-6 font-mono">
			<AdminSectionToolbar
				icon={<FileText className="w-5 h-5" />}
				title="About Page Editor"
				count={sections.length}
				liveHref="/about"
				liveLabel="View /about"
				actions={
					<div className="flex flex-wrap items-center gap-2">
						<button
							type="button"
							onClick={() => setShowPreview((prev) => !prev)}
							className="cursor-pointer rounded-lg border border-surface0 bg-mantle px-3 py-1.5 text-xs font-bold text-subtext0 hover:border-accent hover:text-accent transition-colors"
						>
							{showPreview ? 'Hide Live Preview' : 'Show Live Preview'}
						</button>
						<button
							type="submit"
							form="about-editor-form"
							disabled={isPending}
							className="cursor-pointer inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2 text-xs font-bold uppercase tracking-wider text-accent-fg hover:brightness-110 transition-all disabled:opacity-50"
						>
							{isPending ? (
								<Loader2 className="w-4 h-4 animate-spin" />
							) : (
								<Save className="w-4 h-4" />
							)}
							<span>Save About Page</span>
						</button>
					</div>
				}
			/>

			<div className={`grid grid-cols-1 gap-6 ${showPreview ? 'xl:grid-cols-12' : ''}`}>
				<form
					id="about-editor-form"
					onSubmit={handleSubmit}
					className={`space-y-6 ${showPreview ? 'xl:col-span-6' : ''}`}
				>
					<AdminCard className="space-y-4">
						<h4 className="text-xs font-bold uppercase tracking-widest text-accent border-b border-surface0 pb-2.5">
							1. Hero Bio &amp; Portrait
						</h4>

						<AdminField id="about-heading" label="Page Heading">
							<input
								id="about-heading"
								value={heading}
								onChange={(e) => setHeading(e.target.value)}
								placeholder="About Me"
								className="admin-input-modern"
							/>
						</AdminField>

						<AdminField id="about-avatar" label="Portrait Image URL (Optional)">
							<div className="flex items-center gap-2">
								<input
									id="about-avatar"
									value={avatarUrl}
									onChange={(e) => setAvatarUrl(e.target.value)}
									placeholder="https://... or upload below"
									className="admin-input-modern flex-1"
								/>
								{avatarUrl && (
									<button
										type="button"
										onClick={() => setAvatarUrl('')}
										className="cursor-pointer p-2 rounded-lg border border-surface0 text-subtext0 hover:text-red"
										aria-label="Clear portrait URL"
									>
										<X className="w-4 h-4" />
									</button>
								)}
							</div>
						</AdminField>

						<FileUpload
							onUploadSuccess={(url) => setAvatarUrl(url)}
							label="Upload Portrait Photo"
							helperText="PNG, JPG, or WebP stored in Supabase portfolio_media bucket"
						/>

						<AdminField
							id="about-bio"
							label="Bio Narrative (Markdown)"
							hint={`${bioMarkdown.length} chars`}
						>
							<textarea
								id="about-bio"
								value={bioMarkdown}
								onChange={(e) => setBioMarkdown(e.target.value)}
								rows={8}
								className="admin-input-modern leading-relaxed font-sans text-sm"
							/>
						</AdminField>
					</AdminCard>

					<AdminCard className="space-y-4">
						<div className="flex flex-wrap items-center justify-between gap-2 border-b border-surface0 pb-2.5">
							<div>
								<h4 className="text-xs font-bold uppercase tracking-widest text-accent">
									2. Custom Sections &amp; Galleries ({sections.length})
								</h4>
								<p className="text-[11px] font-sans text-subtext0 mt-0.5">
									Optional cards displayed below your bio (hobbies, photography, etc.).
								</p>
							</div>
							{!isAddingSection && !editingSectionId && (
								<button
									type="button"
									onClick={handleStartAddSection}
									className="cursor-pointer inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-surface0 border border-surface0 hover:border-accent text-accent text-xs font-bold"
								>
									<Plus className="w-3.5 h-3.5" />
									<span>Add Section</span>
								</button>
							)}
						</div>

						{(isAddingSection || editingSectionId) && (
							<div className="rounded-xl border border-accent/40 bg-mantle p-4 space-y-4">
								<div className="flex items-center justify-between border-b border-surface0 pb-2">
									<span className="text-xs font-bold text-text">
										{editingSectionId ? 'Edit Section' : 'New About Section'}
									</span>
									<button
										type="button"
										onClick={() => {
											setIsAddingSection(false);
											setEditingSectionId(null);
										}}
										className="text-subtext0 hover:text-text cursor-pointer"
										aria-label="Cancel section edit"
									>
										✕
									</button>
								</div>

								<AdminField id="sec-title" label="Section Title *">
									<input
										id="sec-title"
										value={sectionForm.title}
										onChange={(e) => setSectionForm((p) => ({ ...p, title: e.target.value }))}
										placeholder="e.g. Outside of Software"
										className="admin-input-modern"
									/>
								</AdminField>

								<AdminField id="sec-content" label="Narrative Markdown (Optional)">
									<textarea
										id="sec-content"
										value={sectionForm.content ?? ''}
										onChange={(e) => setSectionForm((p) => ({ ...p, content: e.target.value }))}
										rows={4}
										className="admin-input-modern leading-relaxed font-sans text-sm"
									/>
								</AdminField>

								<div className="space-y-3">
									<span className="block text-[11px] font-bold uppercase tracking-wider text-subtext0">
										Gallery Images ({sectionForm.images?.length ?? 0})
									</span>

									{sectionForm.images && sectionForm.images.length > 0 && (
										<div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
											{sectionForm.images.map((img, idx) => (
												<div
													key={`${img.url}-${
														// biome-ignore lint/suspicious/noArrayIndexKey: ordered gallery preview
														idx
													}`}
													className="rounded-lg border border-surface0 bg-base p-2 space-y-1.5"
												>
													<div className="relative h-24 w-full overflow-hidden rounded border border-surface0">
														<Image
															src={img.url}
															alt={img.alt || 'Gallery image'}
															fill
															unoptimized
															className="object-cover"
														/>
													</div>
													<input
														value={img.alt}
														onChange={(e) => {
															const nextAlt = e.target.value;
															setSectionForm((prev) => ({
																...prev,
																images: (prev.images ?? []).map((item, i) =>
																	i === idx ? { ...item, alt: nextAlt } : item,
																),
															}));
														}}
														placeholder="Alt text..."
														className="admin-input-modern text-[11px] py-1"
													/>
													<button
														type="button"
														onClick={() =>
															setSectionForm((prev) => ({
																...prev,
																images: (prev.images ?? []).filter((_, i) => i !== idx),
															}))
														}
														className="cursor-pointer w-full py-1 rounded border border-surface0 text-[11px] text-subtext0 hover:text-red"
													>
														Remove
													</button>
												</div>
											))}
										</div>
									)}

									<div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
										<input
											value={newImgUrl}
											onChange={(e) => setNewImgUrl(e.target.value)}
											placeholder="Paste image URL..."
											className="admin-input-modern sm:col-span-2"
										/>
										<div className="flex gap-1.5">
											<input
												value={newImgAlt}
												onChange={(e) => setNewImgAlt(e.target.value)}
												placeholder="Alt text"
												className="admin-input-modern flex-1"
											/>
											<button
												type="button"
												onClick={() => handleAddGalleryImage(newImgUrl, newImgAlt)}
												disabled={!newImgUrl.trim()}
												className="cursor-pointer inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-surface0 border border-surface0 text-xs font-bold text-text hover:text-accent hover:border-accent disabled:opacity-40"
											>
												<ImagePlus className="w-3.5 h-3.5" />
											</button>
										</div>
									</div>

									<FileUpload
										onUploadSuccess={(url) =>
											handleAddGalleryImage(url, newImgAlt || sectionForm.title)
										}
										label="Upload Gallery Photo"
										helperText="Adds image straight into this section grid"
									/>
								</div>

								<div className="flex justify-end gap-2 pt-2 border-t border-surface0">
									<button
										type="button"
										onClick={() => {
											setIsAddingSection(false);
											setEditingSectionId(null);
										}}
										className="cursor-pointer px-3 py-1.5 rounded-lg border border-surface0 text-xs text-subtext0"
									>
										Cancel
									</button>
									<button
										type="button"
										onClick={handleSaveSection}
										disabled={!sectionForm.title.trim()}
										className="cursor-pointer px-4 py-1.5 rounded-lg bg-accent text-accent-fg text-xs font-bold disabled:opacity-50"
									>
										{editingSectionId ? 'Update Section' : 'Add Section'}
									</button>
								</div>
							</div>
						)}

						<div className="space-y-2">
							{sections.map((sec, idx) => (
								<div
									key={sec.id}
									className="p-3.5 rounded-xl border border-surface0 bg-mantle flex items-center justify-between gap-3"
								>
									<div className="min-w-0">
										<div className="flex items-center gap-2">
											<span className="text-xs font-bold text-text"># {sec.title}</span>
											{sec.images && sec.images.length > 0 && (
												<span className="text-[10px] text-accent px-2 py-0.5 rounded bg-surface0">
													{sec.images.length} photo{sec.images.length === 1 ? '' : 's'}
												</span>
											)}
										</div>
										{sec.content && (
											<p className="text-[11px] font-sans text-subtext0 truncate mt-0.5">
												{sec.content}
											</p>
										)}
									</div>

									<div className="flex items-center gap-1 shrink-0">
										<button
											type="button"
											onClick={() => handleMoveSection(idx, 'up')}
											disabled={idx === 0}
											className="cursor-pointer p-1 text-subtext1 hover:text-text disabled:opacity-30"
											aria-label="Move section up"
										>
											<ChevronUp className="w-3.5 h-3.5" />
										</button>
										<button
											type="button"
											onClick={() => handleMoveSection(idx, 'down')}
											disabled={idx === sections.length - 1}
											className="cursor-pointer p-1 text-subtext1 hover:text-text disabled:opacity-30"
											aria-label="Move section down"
										>
											<ChevronDown className="w-3.5 h-3.5" />
										</button>
										<button
											type="button"
											onClick={() => handleEditSection(sec)}
											className="cursor-pointer p-1 text-subtext1 hover:text-accent"
											aria-label="Edit section"
										>
											<Pencil className="w-3.5 h-3.5" />
										</button>
										<button
											type="button"
											onClick={() => setDeleteSectionTarget(sec)}
											className="cursor-pointer p-1 text-subtext1 hover:text-red"
											aria-label="Delete section"
										>
											<Trash2 className="w-3.5 h-3.5" />
										</button>
									</div>
								</div>
							))}
						</div>
					</AdminCard>
				</form>

				{/* Live /about View Preview */}
				{showPreview && (
					<div className="xl:col-span-6 xl:sticky xl:top-24 self-start">
						<LivePreviewFrame title="Live /about Page Preview" routeBadge="/about">
							<div className="space-y-8">
								<section className="space-y-5">
									<h1 className="text-2xl sm:text-3xl font-bold text-text tracking-tight">
										{heading.trim() || 'About Me'}
									</h1>

									<div className="grid grid-cols-1 gap-5 md:grid-cols-3 items-stretch">
										<div className="md:col-span-1">
											<div className="relative h-full min-h-[200px] w-full overflow-hidden rounded-xl border border-surface0 bg-base shadow-lg">
												{avatarUrl ? (
													<Image
														src={avatarUrl}
														alt={displayName}
														fill
														unoptimized
														className="object-cover"
													/>
												) : (
													<div className="flex h-full min-h-[200px] w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-base via-mantle to-crust p-4 text-center">
														<div className="flex h-14 w-14 items-center justify-center rounded-xl border border-surface0 bg-surface0/60 text-lg font-bold text-accent">
															{initials || 'HP'}
														</div>
														<div className="space-y-0.5">
															<p className="text-xs font-semibold text-text">{displayName}</p>
															<p className="text-[11px] text-subtext0">
																{profile?.location?.trim() || 'Kerala, India'}
															</p>
														</div>
													</div>
												)}
											</div>
										</div>

										<div className="md:col-span-2 flex flex-col justify-between space-y-4">
											<AboutMarkdown content={bioMarkdown} />

											<div className="flex flex-wrap items-center gap-2.5 pt-2 font-mono text-xs text-subtext0">
												<span className="inline-flex items-center gap-1">
													<FaGithub className="h-3.5 w-3.5" />
													GitHub
												</span>
												<span className="text-surface1">*</span>
												<span className="inline-flex items-center gap-1">
													<FaLinkedin className="h-3.5 w-3.5" />
													LinkedIn
												</span>
												<span className="text-surface1">*</span>
												<span className="inline-flex items-center gap-1">
													<Mail className="h-3.5 w-3.5" />
													{email}
												</span>
												<span className="text-surface1">*</span>
												<span className="text-accent">All Socials</span>
												<span className="sr-only">
													{github} {linkedin}
												</span>
											</div>
										</div>
									</div>
								</section>

								{sections.map((section) => (
									<div
										key={section.id}
										className="border-surface0 bg-base rounded-xl border p-5 shadow-lg space-y-4"
									>
										<h2 className="text-lg font-semibold text-text font-mono">
											<span className="text-accent mr-1.5">#</span>
											{section.title}
										</h2>
										{section.content?.trim() && <AboutMarkdown content={section.content} />}
										{section.images && section.images.length > 0 && (
											<div className="grid grid-cols-1 gap-3 md:grid-cols-3">
												{section.images.map((img, idx) => (
													<div
														key={`${section.id}-prev-${
															// biome-ignore lint/suspicious/noArrayIndexKey: ordered preview item
															idx
														}`}
														className="relative h-32 w-full overflow-hidden rounded-lg border border-surface0"
													>
														<Image
															src={img.url}
															alt={img.alt || section.title}
															fill
															unoptimized
															className="object-cover"
														/>
													</div>
												))}
											</div>
										)}
									</div>
								))}
							</div>
						</LivePreviewFrame>
					</div>
				)}
			</div>

			<ConfirmDeleteModal
				open={Boolean(deleteSectionTarget)}
				title="Delete About Section?"
				itemName={deleteSectionTarget?.title}
				description="Removes this section and its gallery photos from your /about draft."
				onCancel={() => setDeleteSectionTarget(null)}
				onConfirm={handleConfirmDeleteSection}
			/>
		</div>
	);
}
