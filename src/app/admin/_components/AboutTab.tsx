'use client';

import {
	Check,
	ChevronDown,
	ChevronUp,
	ExternalLink,
	FileText,
	ImagePlus,
	Loader2,
	Pencil,
	Plus,
	Save,
	Trash2,
	X,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useState, useTransition } from 'react';
import { saveAboutAction } from '@/app/actions';
import { FileUpload } from '@/components/ui/FileUpload';
import { resolveAboutContent } from '@/lib/about';
import type { AboutGalleryImage, AboutSection, Profile } from '@/types';

type Props = {
	profile: Profile | null;
};

export function AboutTab({ profile }: Props) {
	const resolved = resolveAboutContent(profile);
	const [isPending, startTransition] = useTransition();
	const [msg, setMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

	const [heading, setHeading] = useState(resolved.heading);
	const [avatarUrl, setAvatarUrl] = useState(resolved.avatar_url);
	const [bioMarkdown, setBioMarkdown] = useState(resolved.bio_markdown);
	const [sections, setSections] = useState<AboutSection[]>(resolved.sections);

	// Section editor modal/drawer state
	const [isAddingSection, setIsAddingSection] = useState(false);
	const [editingSectionId, setEditingSectionId] = useState<string | null>(null);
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
		setSectionForm({
			id: `sec-${Date.now()}`,
			title: '',
			content: '',
			images: [],
		});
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

	function handleCancelSection() {
		setIsAddingSection(false);
		setEditingSectionId(null);
	}

	function handleAddGalleryImage(url: string, alt = '') {
		const trimmed = url.trim();
		if (!trimmed) return;
		const nextImg: AboutGalleryImage = { url: trimmed, alt: alt.trim() };
		setSectionForm((prev) => ({
			...prev,
			images: [...(prev.images ?? []), nextImg],
		}));
		setNewImgUrl('');
		setNewImgAlt('');
	}

	function handleRemoveGalleryImage(index: number) {
		setSectionForm((prev) => ({
			...prev,
			images: (prev.images ?? []).filter((_, idx) => idx !== index),
		}));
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

	function handleDeleteSection(id: string) {
		setSections((prev) => prev.filter((sec) => sec.id !== id));
		if (editingSectionId === id) {
			setEditingSectionId(null);
			setIsAddingSection(false);
		}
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
		setMsg(null);
		startTransition(async () => {
			try {
				await saveAboutAction({
					heading: heading.trim() || 'About Me',
					avatar_url: avatarUrl.trim(),
					bio_markdown: bioMarkdown.trim(),
					sections,
				});
				setMsg({ text: 'About page published cleanly.', type: 'success' });
			} catch {
				setMsg({ text: 'Failed to update About page.', type: 'error' });
			}
		});
	}

	return (
		<form onSubmit={handleSubmit} className="space-y-8 font-mono">
			{/* Top Save Header */}
			<div className="flex flex-wrap items-center justify-between gap-4 border-b border-surface0/80 pb-5">
				<div className="flex items-center gap-2">
					<FileText className="w-5 h-5 text-accent" />
					<span className="text-xs font-bold uppercase tracking-wider text-text">
						About Page Editor (/about)
					</span>
				</div>

				<div className="flex flex-wrap items-center gap-3">
					{msg && (
						<span
							className={`text-xs px-3 py-1 rounded-lg border font-semibold flex items-center gap-1.5 ${
								msg.type === 'success'
									? 'border-green/40 bg-green/10 text-green'
									: 'border-red/40 bg-red/10 text-red'
							}`}
						>
							{msg.type === 'success' ? <Check className="w-3.5 h-3.5" /> : null}
							<span>{msg.text}</span>
						</span>
					)}

					<Link
						href="/about"
						target="_blank"
						className="inline-flex items-center gap-1.5 rounded-xl border border-surface1 bg-surface0/60 px-3.5 py-2 text-xs font-bold text-text hover:text-accent hover:border-accent transition-all"
					>
						<span>Preview /about</span>
						<ExternalLink className="w-3.5 h-3.5" />
					</Link>

					<button
						type="submit"
						disabled={isPending}
						className="inline-flex items-center gap-2 cursor-pointer rounded-xl bg-accent px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-accent-fg hover:brightness-110 active:scale-[0.98] transition-all disabled:opacity-50 shadow-md shadow-accent/10"
					>
						{isPending ? (
							<>
								<Loader2 className="w-4 h-4 animate-spin" />
								<span>Saving…</span>
							</>
						) : (
							<>
								<Save className="w-4 h-4" />
								<span>Save About Page</span>
							</>
						)}
					</button>
				</div>
			</div>

			{/* 1. Hero Section & Portrait */}
			<div className="space-y-5">
				<h3 className="text-xs font-bold uppercase tracking-widest text-accent">
					1. Main Bio &amp; Portrait Card
				</h3>

				<div className="grid grid-cols-1 md:grid-cols-2 gap-5">
					<div className="space-y-1.5">
						<label
							htmlFor="about-heading"
							className="block text-[11px] font-bold uppercase tracking-wider text-subtext0"
						>
							Page Heading
						</label>
						<input
							id="about-heading"
							value={heading}
							onChange={(e) => setHeading(e.target.value)}
							placeholder="About Me"
							className="admin-input-modern"
						/>
					</div>

					<div className="space-y-1.5">
						<label
							htmlFor="about-avatar"
							className="block text-[11px] font-bold uppercase tracking-wider text-subtext0"
						>
							Portrait Image URL (or upload below)
						</label>
						<div className="flex items-center gap-2">
							<input
								id="about-avatar"
								value={avatarUrl}
								onChange={(e) => setAvatarUrl(e.target.value)}
								placeholder="https://... or upload via Supabase"
								className="admin-input-modern flex-1"
							/>
							{avatarUrl && (
								<button
									type="button"
									onClick={() => setAvatarUrl('')}
									className="p-2 rounded-lg border border-surface1 text-subtext0 hover:text-red hover:border-red/40 cursor-pointer"
									title="Clear image"
									aria-label="Clear portrait image"
								>
									<X className="w-4 h-4" />
								</button>
							)}
						</div>
					</div>
				</div>

				{/* Portrait Preview & File Upload */}
				<div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
					<div className="md:col-span-1 rounded-xl border border-surface0 bg-base/60 p-3 flex flex-col items-center justify-center min-h-[160px]">
						{avatarUrl ? (
							<div className="relative w-full h-40 overflow-hidden rounded-lg border border-surface0">
								<Image
									src={avatarUrl}
									alt="About portrait preview"
									fill
									unoptimized
									className="object-cover"
								/>
							</div>
						) : (
							<span className="text-xs text-subtext0 text-center">
								No portrait uploaded yet (initials fallback shown on /about)
							</span>
						)}
					</div>

					<div className="md:col-span-2 flex flex-col justify-center">
						<FileUpload
							onUploadSuccess={(url) => setAvatarUrl(url)}
							label="Upload Portrait Photo"
							helperText="PNG, JPG, or WebP stored in Supabase portfolio_media bucket"
						/>
					</div>
				</div>

				<div className="space-y-1.5">
					<div className="flex items-center justify-between">
						<label
							htmlFor="about-bio"
							className="block text-[11px] font-bold uppercase tracking-wider text-subtext0"
						>
							Bio Narrative (Markdown supported: paragraphs, **bold**, [links](url))
						</label>
						<span className="text-[11px] text-subtext0">{bioMarkdown.length} chars</span>
					</div>
					<textarea
						id="about-bio"
						value={bioMarkdown}
						onChange={(e) => setBioMarkdown(e.target.value)}
						rows={8}
						placeholder="Write your multi-paragraph bio with links to projects, interests, etc..."
						className="admin-input-modern leading-relaxed font-sans text-sm"
					/>
				</div>
			</div>

			{/* 2. Additional Sections (Hobbies, Galleries, Outside of Software, etc.) */}
			<div className="space-y-4">
				<div className="flex flex-wrap items-center justify-between gap-2">
					<div>
						<h3 className="text-xs font-bold uppercase tracking-widest text-accent">
							2. Additional Sections &amp; Photo Galleries
						</h3>
						<p className="text-[11px] text-subtext0 mt-0.5 font-sans">
							Optional cards below your bio (e.g. Outside of Software, Hobbies, Photography, Pets).
						</p>
					</div>

					{!isAddingSection && !editingSectionId && (
						<button
							type="button"
							onClick={handleStartAddSection}
							className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface0 hover:bg-surface1 border border-surface1 hover:border-accent text-accent text-xs font-bold transition-all cursor-pointer"
						>
							<Plus className="w-3.5 h-3.5" />
							<span>Add Section</span>
						</button>
					)}
				</div>

				{(isAddingSection || editingSectionId) && (
					<div className="rounded-xl border border-accent/40 bg-surface0/30 p-5 space-y-4">
						<div className="flex items-center justify-between border-b border-surface0/80 pb-3">
							<span className="text-xs font-bold uppercase tracking-wider text-text">
								{editingSectionId ? 'Edit Section' : 'New About Section'}
							</span>
							<button
								type="button"
								onClick={handleCancelSection}
								className="text-subtext0 hover:text-text p-1 text-xs cursor-pointer"
								aria-label="Cancel section edit"
							>
								✕
							</button>
						</div>

						<div className="space-y-1.5">
							<label
								htmlFor="sec-title"
								className="block text-[11px] font-bold uppercase tracking-wider text-subtext0"
							>
								Section Heading
							</label>
							<input
								id="sec-title"
								value={sectionForm.title}
								onChange={(e) => setSectionForm((prev) => ({ ...prev, title: e.target.value }))}
								placeholder="e.g. Outside of Software / Photography"
								className="admin-input-modern"
							/>
						</div>

						<div className="space-y-1.5">
							<label
								htmlFor="sec-content"
								className="block text-[11px] font-bold uppercase tracking-wider text-subtext0"
							>
								Narrative / Markdown (Optional)
							</label>
							<textarea
								id="sec-content"
								value={sectionForm.content ?? ''}
								onChange={(e) => setSectionForm((prev) => ({ ...prev, content: e.target.value }))}
								rows={4}
								placeholder="Share hobbies, side interests, hackathons, or captions..."
								className="admin-input-modern leading-relaxed font-sans text-sm"
							/>
						</div>

						{/* Gallery Images Manager */}
						<div className="space-y-3 pt-1">
							<span className="block text-[11px] font-bold uppercase tracking-wider text-subtext0">
								Gallery Images (Optional, 3-column grid on /about)
							</span>

							{sectionForm.images && sectionForm.images.length > 0 && (
								<div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
									{sectionForm.images.map((img, idx) => (
										<div
											key={`${img.url}-${
												// biome-ignore lint/suspicious/noArrayIndexKey: ordered preview item
												idx
											}`}
											className="rounded-lg border border-surface0 bg-base p-2 space-y-2"
										>
											<div className="relative h-28 w-full overflow-hidden rounded border border-surface0">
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
												placeholder="Alt description..."
												className="admin-input-modern text-[11px] py-1"
											/>
											<button
												type="button"
												onClick={() => handleRemoveGalleryImage(idx)}
												className="w-full py-1 rounded border border-surface1 text-[11px] text-subtext0 hover:text-red hover:border-red/40 cursor-pointer"
											>
												Remove Photo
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
								<div className="flex gap-2">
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
										className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-surface0 border border-surface1 text-xs font-bold text-text hover:text-accent hover:border-accent disabled:opacity-40 cursor-pointer shrink-0"
									>
										<ImagePlus className="w-3.5 h-3.5" />
										<span>Add</span>
									</button>
								</div>
							</div>

							<FileUpload
								onUploadSuccess={(url) =>
									handleAddGalleryImage(url, newImgAlt || sectionForm.title)
								}
								label="Or Upload Gallery Photo"
								helperText="Uploads directly into this section's photo grid"
							/>
						</div>

						<div className="flex items-center justify-end gap-2 pt-2">
							<button
								type="button"
								onClick={handleCancelSection}
								className="px-3.5 py-1.5 rounded-lg border border-surface1 text-subtext0 text-xs font-semibold cursor-pointer"
							>
								Cancel
							</button>
							<button
								type="button"
								onClick={handleSaveSection}
								disabled={!sectionForm.title.trim()}
								className="px-4 py-1.5 rounded-lg bg-accent text-accent-fg text-xs font-bold transition-all disabled:opacity-50 cursor-pointer"
							>
								{editingSectionId ? 'Update Section' : 'Add Section'}
							</button>
						</div>
					</div>
				)}

				{/* Existing Sections List */}
				<div className="space-y-2.5">
					{sections.length === 0 ? (
						<div className="p-6 rounded-xl border border-dashed border-surface1 bg-surface0/20 text-center text-subtext0 text-xs">
							No extra sections added yet. Click &quot;Add Section&quot; to add hobbies, interests,
							or photo galleries.
						</div>
					) : (
						sections.map((sec, idx) => (
							<div
								key={sec.id}
								className="p-4 rounded-xl border border-surface0/80 bg-mantle hover:border-surface1 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
							>
								<div className="space-y-1 min-w-0">
									<div className="flex items-center gap-2">
										<span className="text-xs font-bold text-text"># {sec.title}</span>
										{sec.images && sec.images.length > 0 && (
											<span className="text-[10px] font-mono text-accent px-2 py-0.5 rounded bg-surface0">
												{sec.images.length} photo{sec.images.length === 1 ? '' : 's'}
											</span>
										)}
									</div>
									{sec.content && (
										<p className="text-xs font-sans text-subtext0 line-clamp-1">{sec.content}</p>
									)}
								</div>

								<div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
									<button
										type="button"
										onClick={() => handleMoveSection(idx, 'up')}
										disabled={idx === 0}
										className="p-1.5 rounded-lg text-subtext1 hover:text-text hover:bg-surface0 disabled:opacity-30 cursor-pointer"
										aria-label="Move section up"
									>
										<ChevronUp className="w-3.5 h-3.5" />
									</button>
									<button
										type="button"
										onClick={() => handleMoveSection(idx, 'down')}
										disabled={idx === sections.length - 1}
										className="p-1.5 rounded-lg text-subtext1 hover:text-text hover:bg-surface0 disabled:opacity-30 cursor-pointer"
										aria-label="Move section down"
									>
										<ChevronDown className="w-3.5 h-3.5" />
									</button>
									<button
										type="button"
										onClick={() => handleEditSection(sec)}
										className="p-1.5 rounded-lg text-subtext1 hover:text-accent hover:bg-surface0 cursor-pointer"
										aria-label="Edit section"
									>
										<Pencil className="w-3.5 h-3.5" />
									</button>
									<button
										type="button"
										onClick={() => handleDeleteSection(sec.id)}
										className="p-1.5 rounded-lg text-subtext1 hover:text-red hover:bg-surface0 cursor-pointer"
										aria-label="Delete section"
									>
										<Trash2 className="w-3.5 h-3.5" />
									</button>
								</div>
							</div>
						))
					)}
				</div>
			</div>
		</form>
	);
}
