'use client';

import {
	Check,
	ChevronDown,
	ChevronUp,
	ExternalLink,
	FileText,
	Loader2,
	Pencil,
	Plus,
	Save,
	Trash2,
	UserCheck,
} from 'lucide-react';
import Image from 'next/image';
import { useState, useTransition } from 'react';
import { saveProfileAction } from '@/app/actions';
import { DEFAULT_AFFILIATIONS } from '@/components/resume/AffiliationRibbon';
import { FileUpload } from '@/components/ui/FileUpload';
import type { Affiliation, Profile } from '@/types';

type Props = { profile: Profile | null };

export function ProfileTab({ profile }: Props) {
	const [isPending, startTransition] = useTransition();
	const [msg, setMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

	const [form, setForm] = useState({
		name: profile?.name ?? '',
		tagline: profile?.tagline ?? '',
		summary: profile?.summary ?? '',
		location: profile?.location ?? '',
		email: profile?.email ?? '',
		resume: profile?.resume ?? '',
		github: profile?.social?.github ?? '',
		linkedin: profile?.social?.linkedin ?? '',
		x: profile?.social?.x ?? profile?.social?.twitter ?? '',
		instagram: profile?.social?.instagram ?? '',
		socials_subtitle: profile?.social?.socials_subtitle ?? '',
	});

	function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
		setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
	}

	function handleResumeUploadSuccess(url: string) {
		setForm((prev) => ({ ...prev, resume: url }));
		setMsg({
			text: 'Resume uploaded successfully. Click "Save Profile" to commit.',
			type: 'success',
		});
	}

	const MAX_AFFILIATIONS = 3;

	const [affiliations, setAffiliations] = useState<Affiliation[]>(() => {
		if (profile?.social?.affiliations && Array.isArray(profile.social.affiliations)) {
			return profile.social.affiliations.slice(0, MAX_AFFILIATIONS);
		}
		return DEFAULT_AFFILIATIONS.slice(0, MAX_AFFILIATIONS);
	});

	const [isAddingAff, setIsAddingAff] = useState(false);
	const [editingAffId, setEditingAffId] = useState<string | null>(null);
	const [itemForm, setItemForm] = useState<Affiliation>({
		id: '',
		title: '',
		status: '',
		role: '',
		details: '',
		tags: [],
		logo_url: '',
		icon_svg: '',
		website: '',
		date_range: '',
	});
	const [tagsInput, setTagsInput] = useState('');

	function handleStartAddAff() {
		if (affiliations.length >= MAX_AFFILIATIONS) {
			setMsg({ text: 'Maximum of 3 affiliation badges allowed.', type: 'error' });
			return;
		}
		setEditingAffId(null);
		setIsAddingAff(true);
		setItemForm({
			id: `aff-${Date.now()}`,
			title: '',
			status: '',
			role: '',
			details: '',
			tags: [],
			logo_url: '',
			icon_svg: '',
			website: '',
			date_range: '',
		});
		setTagsInput('');
	}

	function handleEditAff(aff: Affiliation) {
		setIsAddingAff(false);
		setEditingAffId(aff.id);
		setItemForm({ ...aff });
		setTagsInput(aff.tags?.join(', ') || '');
	}

	function handleCancelAff() {
		setIsAddingAff(false);
		setEditingAffId(null);
	}

	function handleSaveAff() {
		if (!itemForm.title.trim()) return;
		if (!editingAffId && affiliations.length >= MAX_AFFILIATIONS) {
			setMsg({ text: 'Maximum of 3 affiliation badges allowed.', type: 'error' });
			return;
		}

		const parsedTags = tagsInput
			.split(',')
			.map((t) => t.trim())
			.filter(Boolean);

		const updatedItem: Affiliation = {
			...itemForm,
			title: itemForm.title.trim(),
			status: itemForm.status?.trim() || undefined,
			role: itemForm.role.trim(),
			details: itemForm.details.trim(),
			tags: parsedTags,
			logo_url: itemForm.logo_url?.trim() || undefined,
			icon_svg: itemForm.icon_svg?.trim() || undefined,
			website: itemForm.website?.trim() || undefined,
			date_range: itemForm.date_range?.trim() || undefined,
		};

		if (editingAffId) {
			setAffiliations((prev) =>
				prev.map((item) => (item.id === editingAffId ? updatedItem : item)),
			);
		} else {
			setAffiliations((prev) => [...prev, updatedItem].slice(0, MAX_AFFILIATIONS));
		}

		setIsAddingAff(false);
		setEditingAffId(null);
	}

	function handleDeleteAff(id: string) {
		setAffiliations((prev) => prev.filter((item) => item.id !== id));
		if (editingAffId === id) {
			setEditingAffId(null);
			setIsAddingAff(false);
		}
	}

	function handleMoveAff(index: number, direction: 'up' | 'down') {
		const targetIndex = direction === 'up' ? index - 1 : index + 1;
		if (targetIndex < 0 || targetIndex >= affiliations.length) return;
		setAffiliations((prev) => {
			const copy = [...prev];
			const [moved] = copy.splice(index, 1);
			copy.splice(targetIndex, 0, moved);
			return copy;
		});
	}

	async function persistProfile(nextForm: typeof form, currentAffiliations = affiliations) {
		await saveProfileAction({
			name: nextForm.name,
			tagline: nextForm.tagline,
			summary: nextForm.summary,
			location: nextForm.location,
			email: nextForm.email,
			resume: nextForm.resume,
			social: {
				...(profile?.social ?? {}),
				github: nextForm.github,
				linkedin: nextForm.linkedin,
				x: nextForm.x,
				instagram: nextForm.instagram,
				socials_subtitle: nextForm.socials_subtitle,
				affiliations: currentAffiliations,
			},
		});
	}

	function handleSubmit(e: React.FormEvent) {
		e.preventDefault();
		setMsg(null);
		startTransition(async () => {
			try {
				await persistProfile(form, affiliations);
				setMsg({ text: 'Profile changes successfully published.', type: 'success' });
			} catch {
				setMsg({ text: 'Failed to save profile changes.', type: 'error' });
			}
		});
	}

	return (
		<form onSubmit={handleSubmit} className="space-y-8 font-mono">
			<div className="flex flex-wrap items-center justify-between gap-4 border-b border-surface0/80 pb-5">
				<div className="flex items-center gap-2">
					<UserCheck className="w-5 h-5 text-accent" />
					<span className="text-xs font-bold uppercase tracking-wider text-text">
						Profile Configuration
					</span>
				</div>

				<div className="flex items-center gap-3">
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
								<span>Save Profile</span>
							</>
						)}
					</button>
				</div>
			</div>

			<div className="space-y-4">
				<h3 className="text-xs font-bold uppercase tracking-widest text-accent">
					1. Core Identity & Contact
				</h3>
				<div className="grid grid-cols-1 md:grid-cols-2 gap-5">
					<Field id="name" label="Display Name">
						<input
							id="name"
							name="name"
							value={form.name}
							onChange={handleChange}
							className="admin-input-modern"
						/>
					</Field>

					<Field id="location" label="Location">
						<input
							id="location"
							name="location"
							value={form.location}
							onChange={handleChange}
							className="admin-input-modern"
						/>
					</Field>

					<Field id="email" label="Primary Email">
						<input
							id="email"
							name="email"
							type="email"
							value={form.email}
							onChange={handleChange}
							className="admin-input-modern"
						/>
					</Field>

					<Field id="tagline" label="Short Tagline">
						<input
							id="tagline"
							name="tagline"
							value={form.tagline}
							onChange={handleChange}
							className="admin-input-modern"
						/>
					</Field>
				</div>
			</div>

			<div className="space-y-4">
				<div className="flex items-center justify-between">
					<h3 className="text-xs font-bold uppercase tracking-widest text-accent">
						2. Bio & Summary Narrative
					</h3>
					<span className="text-[11px] text-subtext0">{form.summary.length} characters</span>
				</div>
				<Field id="summary" label="Public Summary (Used on Home & OG Meta)">
					<textarea
						id="summary"
						name="summary"
						value={form.summary}
						onChange={handleChange}
						rows={4}
						className="admin-input-modern leading-relaxed"
					/>
				</Field>
			</div>

			<div className="space-y-4">
				<h3 className="text-xs font-bold uppercase tracking-widest text-accent">
					3. Social Profiles & Networks
				</h3>
				<div className="grid grid-cols-1 md:grid-cols-2 gap-5">
					<Field id="github" label="GitHub Profile URL">
						<input
							id="github"
							name="github"
							value={form.github}
							onChange={handleChange}
							className="admin-input-modern"
						/>
					</Field>

					<Field id="linkedin" label="LinkedIn Profile URL">
						<input
							id="linkedin"
							name="linkedin"
							value={form.linkedin}
							onChange={handleChange}
							className="admin-input-modern"
						/>
					</Field>

					<Field id="x" label="X / Twitter URL (Optional)">
						<input
							id="x"
							name="x"
							value={form.x}
							onChange={handleChange}
							placeholder="https://x.com/..."
							className="admin-input-modern"
						/>
					</Field>

					<Field id="instagram" label="Instagram URL (Optional)">
						<input
							id="instagram"
							name="instagram"
							value={form.instagram}
							onChange={handleChange}
							placeholder="https://instagram.com/..."
							className="admin-input-modern"
						/>
					</Field>
				</div>

				<Field id="socials_subtitle" label="/socials Page Subtitle">
					<input
						id="socials_subtitle"
						name="socials_subtitle"
						value={form.socials_subtitle}
						onChange={handleChange}
						placeholder="Find me across the web. Let's build something together."
						className="admin-input-modern"
					/>
				</Field>
			</div>

			<div className="space-y-4">
				<div className="flex flex-wrap items-center justify-between gap-2">
					<div>
						<div className="flex items-center gap-2">
							<h3 className="text-xs font-bold uppercase tracking-widest text-accent">
								4. Key Affiliations & Ribbon Badges
							</h3>
							<span className="text-[10px] px-2 py-0.5 rounded-full bg-surface0 border border-surface1 text-accent font-mono font-semibold">
								{affiliations.length} / {MAX_AFFILIATIONS} Max
							</span>
						</div>
						<p className="text-[11px] text-subtext0 mt-0.5">
							Configure up to 3 badges shown in the hero ribbon with custom SVG icons or logos,
							titles, and popover content.
						</p>
					</div>

					{!isAddingAff && !editingAffId && (
						<button
							type="button"
							onClick={handleStartAddAff}
							disabled={affiliations.length >= MAX_AFFILIATIONS}
							className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface0 hover:bg-surface1 border border-surface1 hover:border-accent text-accent text-xs font-bold transition-all cursor-pointer shadow-xs disabled:opacity-40 disabled:cursor-not-allowed"
						>
							<Plus className="w-3.5 h-3.5" />
							<span>
								{affiliations.length >= MAX_AFFILIATIONS
									? 'Max 3 Badges Reached'
									: 'Add Affiliation'}
							</span>
						</button>
					)}
				</div>

				{/* Affiliation Editor Form */}
				{(isAddingAff || editingAffId) && (
					<div className="rounded-xl border border-accent/40 bg-surface0/30 p-5 space-y-4 animate-in fade-in">
						<div className="flex items-center justify-between border-b border-surface0/80 pb-3">
							<span className="text-xs font-bold uppercase tracking-wider text-text">
								{editingAffId ? 'Edit Affiliation' : 'New Affiliation'}
							</span>
							<button
								type="button"
								onClick={handleCancelAff}
								className="text-subtext0 hover:text-text p-1 text-xs cursor-pointer"
								aria-label="Cancel editing"
							>
								✕
							</button>
						</div>

						<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
							<Field id="aff-title" label="Name / Organization (e.g. MuLearn)">
								<input
									id="aff-title"
									value={itemForm.title}
									onChange={(e) => setItemForm((prev) => ({ ...prev, title: e.target.value }))}
									placeholder="MuLearn"
									className="admin-input-modern"
								/>
							</Field>

							<Field id="aff-role" label="Role / Subtitle (e.g. Frontend Intern)">
								<input
									id="aff-role"
									value={itemForm.role}
									onChange={(e) => setItemForm((prev) => ({ ...prev, role: e.target.value }))}
									placeholder="Frontend Intern"
									className="admin-input-modern"
								/>
							</Field>

							<Field
								id="aff-status"
								label="Status Tag (e.g. Past, Current, Active — leave blank for active)"
							>
								<input
									id="aff-status"
									value={itemForm.status ?? ''}
									onChange={(e) => setItemForm((prev) => ({ ...prev, status: e.target.value }))}
									placeholder="Past or leave blank"
									className="admin-input-modern"
								/>
							</Field>

							<Field
								id="aff-date-range"
								label="Date Range (e.g. January 2026 – Present or Oct 2025)"
							>
								<input
									id="aff-date-range"
									value={itemForm.date_range ?? ''}
									onChange={(e) => setItemForm((prev) => ({ ...prev, date_range: e.target.value }))}
									placeholder="January 2026 – Present"
									className="admin-input-modern"
								/>
							</Field>

							<Field id="aff-website" label="Website URL (Optional, for click dialog)">
								<input
									id="aff-website"
									value={itemForm.website ?? ''}
									onChange={(e) => setItemForm((prev) => ({ ...prev, website: e.target.value }))}
									placeholder="https://mulearn.org"
									className="admin-input-modern"
								/>
							</Field>

							<Field id="aff-tags" label="Tags (comma-separated)">
								<input
									id="aff-tags"
									value={tagsInput}
									onChange={(e) => setTagsInput(e.target.value)}
									placeholder="Next.js, React, TypeScript"
									className="admin-input-modern"
								/>
							</Field>
						</div>

						{/* Icon SVG & Logo Input Options */}
						<div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
							<Field
								id="aff-icon-svg"
								label="Icon SVG Code (Optional, paste raw <svg>...</svg> vector code)"
							>
								<div className="flex gap-2 items-start">
									<textarea
										id="aff-icon-svg"
										value={itemForm.icon_svg ?? ''}
										onChange={(e) => setItemForm((prev) => ({ ...prev, icon_svg: e.target.value }))}
										placeholder="<svg viewBox='0 0 24 24'>...</svg>"
										rows={2}
										className="admin-input-modern flex-1 font-mono text-xs"
									/>
									{itemForm.icon_svg?.trim().startsWith('<svg') && (
										<div
											className="w-10 h-10 rounded-lg bg-surface0 border border-surface1 flex items-center justify-center p-1.5 shrink-0 text-accent [&>svg]:w-full [&>svg]:h-full"
											// biome-ignore lint/security/noDangerouslySetInnerHtml: admin SVG preview
											dangerouslySetInnerHTML={{ __html: itemForm.icon_svg }}
										/>
									)}
								</div>
							</Field>

							<Field
								id="aff-logo"
								label="Or Logo Image URL / File Path (e.g. /logos/mulearn.svg or https://...)"
							>
								<div className="flex gap-2 items-center">
									<input
										id="aff-logo"
										value={itemForm.logo_url ?? ''}
										onChange={(e) => setItemForm((prev) => ({ ...prev, logo_url: e.target.value }))}
										placeholder="/logos/mulearn.svg or https://..."
										className="admin-input-modern flex-1"
									/>
									{itemForm.logo_url && (
										<div className="w-9 h-9 rounded bg-surface0 border border-surface1 flex items-center justify-center p-1 shrink-0">
											<Image
												src={itemForm.logo_url}
												alt="Logo preview"
												width={28}
												height={28}
												unoptimized
												className="max-h-7 max-w-7 object-contain"
											/>
										</div>
									)}
								</div>
							</Field>
						</div>

						<div className="pt-1">
							<p className="text-[11px] font-bold uppercase tracking-wider text-subtext0 mb-1.5">
								Or Upload Logo File (Optional)
							</p>
							<FileUpload
								onUploadSuccess={(url) => setItemForm((prev) => ({ ...prev, logo_url: url }))}
								label="Upload Logo File"
								helperText="SVG, PNG, or WebP logo file"
							/>
						</div>

						<Field id="aff-details" label="Content / Narrative (Shown in Click Popover)">
							<textarea
								id="aff-details"
								value={itemForm.details}
								onChange={(e) => setItemForm((prev) => ({ ...prev, details: e.target.value }))}
								placeholder="Describe responsibilities, contributions, and context..."
								rows={3}
								className="admin-input-modern leading-relaxed"
							/>
						</Field>

						<div className="flex items-center justify-end gap-2 pt-2">
							<button
								type="button"
								onClick={handleCancelAff}
								className="px-3.5 py-1.5 rounded-lg border border-surface1 hover:border-surface2 text-subtext0 text-xs font-semibold cursor-pointer"
							>
								Cancel
							</button>
							<button
								type="button"
								onClick={handleSaveAff}
								disabled={!itemForm.title.trim()}
								className="px-4 py-1.5 rounded-lg bg-accent text-accent-fg hover:brightness-110 text-xs font-bold transition-all disabled:opacity-50 cursor-pointer"
							>
								{editingAffId ? 'Update Item' : 'Add to Ribbon'}
							</button>
						</div>
					</div>
				)}

				{/* Affiliation Items List */}
				<div className="space-y-2.5">
					{affiliations.length === 0 ? (
						<div className="p-6 rounded-xl border border-dashed border-surface1 bg-surface0/20 text-center text-subtext0 text-xs">
							No affiliations configured. Click &quot;Add Affiliation&quot; to create one.
						</div>
					) : (
						affiliations.map((aff, idx) => (
							<div
								key={aff.id}
								className="p-3.5 rounded-xl border border-surface0/80 bg-mantle hover:border-surface1 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
							>
								<div className="flex items-center gap-3">
									{aff.icon_svg?.trim().startsWith('<svg') ? (
										<div
											className="w-9 h-9 rounded-lg bg-surface0 border border-surface1 flex items-center justify-center p-1 shrink-0 text-accent [&>svg]:w-6 [&>svg]:h-6"
											// biome-ignore lint/security/noDangerouslySetInnerHtml: admin SVG thumbnail
											dangerouslySetInnerHTML={{ __html: aff.icon_svg }}
										/>
									) : aff.logo_url ? (
										<div className="w-9 h-9 rounded-lg bg-surface0 border border-surface1 flex items-center justify-center p-1 shrink-0">
											<Image
												src={aff.logo_url}
												alt={aff.title}
												width={28}
												height={28}
												unoptimized
												className="max-h-7 max-w-7 object-contain"
											/>
										</div>
									) : (
										<div className="w-9 h-9 rounded-lg bg-surface0 border border-surface1 flex items-center justify-center text-xs font-mono font-bold text-accent shrink-0">
											{aff.title.slice(0, 2).toUpperCase()}
										</div>
									)}
									<div>
										<div className="flex items-center gap-2">
											<span className="text-xs font-bold text-text">{aff.title}</span>
											{aff.status && (
												<span className="text-[10px] font-mono text-subtext1 px-1.5 py-0.5 rounded bg-surface0 border border-surface1/40">
													({aff.status})
												</span>
											)}
										</div>
										<p className="text-[11px] text-subtext0 font-sans line-clamp-1 mt-0.5">
											{aff.role} — {aff.details}
										</p>
									</div>
								</div>

								<div className="flex items-center gap-1.5 self-end sm:self-center shrink-0">
									<button
										type="button"
										onClick={() => handleMoveAff(idx, 'up')}
										disabled={idx === 0}
										className="p-1.5 rounded-lg text-subtext1 hover:text-text hover:bg-surface0 disabled:opacity-30 transition-colors cursor-pointer"
										title="Move Up"
										aria-label="Move Up"
									>
										<ChevronUp className="w-3.5 h-3.5" />
									</button>
									<button
										type="button"
										onClick={() => handleMoveAff(idx, 'down')}
										disabled={idx === affiliations.length - 1}
										className="p-1.5 rounded-lg text-subtext1 hover:text-text hover:bg-surface0 disabled:opacity-30 transition-colors cursor-pointer"
										title="Move Down"
										aria-label="Move Down"
									>
										<ChevronDown className="w-3.5 h-3.5" />
									</button>
									<button
										type="button"
										onClick={() => handleEditAff(aff)}
										className="p-1.5 rounded-lg text-subtext1 hover:text-accent hover:bg-surface0 transition-colors cursor-pointer"
										title="Edit"
										aria-label="Edit"
									>
										<Pencil className="w-3.5 h-3.5" />
									</button>
									<button
										type="button"
										onClick={() => handleDeleteAff(aff.id)}
										className="p-1.5 rounded-lg text-subtext1 hover:text-red hover:bg-surface0 transition-colors cursor-pointer"
										title="Delete"
										aria-label="Delete"
									>
										<Trash2 className="w-3.5 h-3.5" />
									</button>
								</div>
							</div>
						))
					)}
				</div>
			</div>

			<div className="space-y-4">
				<h3 className="text-xs font-bold uppercase tracking-widest text-accent">
					5. Resume Document & PDF Storage
				</h3>
				<div className="rounded-xl border border-surface0 bg-base/40 p-5 space-y-4">
					<Field id="resume" label="Direct Resume Link or Upload New PDF">
						<div className="flex flex-col sm:flex-row gap-3 items-stretch">
							<input
								id="resume"
								name="resume"
								value={form.resume}
								onChange={handleChange}
								className="admin-input-modern flex-1"
							/>
							{form.resume && (
								<a
									href={form.resume}
									target="_blank"
									rel="noreferrer"
									className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border border-surface1 bg-surface0/60 text-xs font-bold text-text hover:text-accent hover:border-accent transition-all shrink-0"
								>
									<FileText className="w-3.5 h-3.5" />
									<span>Preview PDF</span>
									<ExternalLink className="w-3 h-3" />
								</a>
							)}
						</div>
					</Field>

					<div className="pt-2">
						<span className="text-[11px] text-subtext0 uppercase tracking-wider block mb-2 font-semibold">
							Upload PDF to Cloud Storage
						</span>
						<FileUpload
							onUploadSuccess={handleResumeUploadSuccess}
							accept="application/pdf"
							label="Upload Resume PDF"
							helperText="Select a PDF to store in Supabase portfolio_media bucket"
						/>
					</div>
				</div>
			</div>
		</form>
	);
}

function Field({ id, label, children }: { id?: string; label: string; children: React.ReactNode }) {
	return (
		<div className="space-y-1.5 text-left">
			<label
				htmlFor={id}
				className="block text-[11px] font-bold uppercase tracking-wider text-subtext0"
			>
				{label}
			</label>
			{children}
		</div>
	);
}
