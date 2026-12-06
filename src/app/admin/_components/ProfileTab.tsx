'use client';

import {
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
import { useRouter } from 'next/navigation';
import { useEffect, useState, useTransition } from 'react';
import { saveProfileAction } from '@/app/actions';
import { AffiliationRibbon, DEFAULT_AFFILIATIONS } from '@/components/resume/AffiliationRibbon';
import { Header } from '@/components/resume/Header';
import { FileUpload } from '@/components/ui/FileUpload';
import { DEFAULT_PROFILE } from '@/lib/defaults';
import type { Affiliation, Profile } from '@/types';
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
	onNavigateTab?: (tab: string) => void;
};

const MAX_AFFILIATIONS = 3;

export function ProfileTab({ profile, onNavigateTab }: Props) {
	const router = useRouter();
	const { showToast } = useAdminToast();
	const [isPending, startTransition] = useTransition();
	const [showPreview, setShowPreview] = useState(true);
	const [previewRoute, setPreviewRoute] = useState<'/' | '/contact'>('/');

	const [form, setForm] = useState({
		name: profile?.name ?? DEFAULT_PROFILE.name,
		tagline: profile?.tagline ?? DEFAULT_PROFILE.tagline,
		summary: profile?.summary ?? '',
		location: profile?.location ?? DEFAULT_PROFILE.location,
		email: profile?.email ?? DEFAULT_PROFILE.email,
		resume: profile?.resume ?? '',
		availability_status: profile?.social?.availability_status ?? DEFAULT_PROFILE.availabilityStatus,
		availability_note: profile?.social?.availability_note ?? DEFAULT_PROFILE.availabilityNote,
	});

	const [affiliations, setAffiliations] = useState<Affiliation[]>(() => {
		if (profile?.social?.affiliations && Array.isArray(profile.social.affiliations)) {
			return profile.social.affiliations.slice(0, MAX_AFFILIATIONS);
		}
		return DEFAULT_AFFILIATIONS.slice(0, MAX_AFFILIATIONS);
	});

	useEffect(() => {
		setForm({
			name: profile?.name ?? DEFAULT_PROFILE.name,
			tagline: profile?.tagline ?? DEFAULT_PROFILE.tagline,
			summary: profile?.summary ?? '',
			location: profile?.location ?? DEFAULT_PROFILE.location,
			email: profile?.email ?? DEFAULT_PROFILE.email,
			resume: profile?.resume ?? '',
			availability_status:
				profile?.social?.availability_status ?? DEFAULT_PROFILE.availabilityStatus,
			availability_note: profile?.social?.availability_note ?? DEFAULT_PROFILE.availabilityNote,
		});
		if (profile?.social?.affiliations && Array.isArray(profile.social.affiliations)) {
			setAffiliations(profile.social.affiliations.slice(0, MAX_AFFILIATIONS));
		} else {
			setAffiliations(DEFAULT_AFFILIATIONS.slice(0, MAX_AFFILIATIONS));
		}
	}, [profile]);

	const [isAddingAff, setIsAddingAff] = useState(false);
	const [editingAffId, setEditingAffId] = useState<string | null>(null);
	const [deleteAffTarget, setDeleteAffTarget] = useState<Affiliation | null>(null);
	const [itemForm, setItemForm] = useState<Affiliation>({
		id: '',
		title: '',
		status: '',
		role: '',
		details: '',
		logo_url: '',
		icon_svg: '',
		website: '',
		date_range: '',
	});

	function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
		setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
	}

	function handleResumeUploadSuccess(url: string) {
		setForm((prev) => ({ ...prev, resume: url }));
		showToast('Resume uploaded. Click "Save Hero & Profile" to publish.', 'success');
	}

	function handleStartAddAff() {
		if (affiliations.length >= MAX_AFFILIATIONS) {
			showToast('Maximum of 3 affiliation badges allowed.', 'error');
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
			logo_url: '',
			icon_svg: '',
			website: '',
			date_range: '',
		});
	}

	function handleEditAff(aff: Affiliation) {
		setIsAddingAff(false);
		setEditingAffId(aff.id);
		setItemForm({ ...aff });
	}

	function handleSaveAff() {
		if (!itemForm.title.trim()) return;
		if (!editingAffId && affiliations.length >= MAX_AFFILIATIONS) {
			showToast('Maximum of 3 affiliation badges allowed.', 'error');
			return;
		}

		const updatedItem: Affiliation = {
			...itemForm,
			title: itemForm.title.trim(),
			status: itemForm.status?.trim() || undefined,
			role: itemForm.role.trim(),
			details: itemForm.details.trim(),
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

	function handleConfirmDeleteAff() {
		if (!deleteAffTarget) return;
		const id = deleteAffTarget.id;
		setAffiliations((prev) => prev.filter((item) => item.id !== id));
		if (editingAffId === id) {
			setEditingAffId(null);
			setIsAddingAff(false);
		}
		setDeleteAffTarget(null);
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

	function handleSubmit(e: React.FormEvent) {
		e.preventDefault();
		startTransition(async () => {
			try {
				await saveProfileAction({
					name: form.name,
					tagline: form.tagline,
					summary: form.summary,
					location: form.location,
					email: form.email,
					resume: form.resume,
					social: {
						availability_status: form.availability_status,
						availability_note: form.availability_note,
						affiliations,
					},
				});
				showToast('Homepage Hero, Availability & Profile changes published.', 'success');
				router.refresh();
			} catch {
				showToast('Failed to save profile changes.', 'error');
			}
		});
	}

	return (
		<div className="space-y-6 font-mono">
			<AdminSectionToolbar
				icon={<UserCheck className="w-5 h-5" />}
				title="Homepage Hero & Identity"
				liveHref="/"
				liveLabel="View /"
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
							form="profile-editor-form"
							disabled={isPending}
							className="cursor-pointer inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2 text-xs font-bold uppercase tracking-wider text-accent-fg hover:brightness-110 transition-all disabled:opacity-50"
						>
							{isPending ? (
								<Loader2 className="w-4 h-4 animate-spin" />
							) : (
								<Save className="w-4 h-4" />
							)}
							<span>Save Hero &amp; Profile</span>
						</button>
					</div>
				}
			/>

			<div className={`grid grid-cols-1 gap-6 ${showPreview ? 'xl:grid-cols-12' : ''}`}>
				<form
					id="profile-editor-form"
					onSubmit={handleSubmit}
					className={`space-y-6 ${showPreview ? 'xl:col-span-6' : ''}`}
				>
					{/* 1. Core Identity & Contact */}
					<AdminCard className="space-y-4">
						<h4 className="text-xs font-bold uppercase tracking-widest text-accent border-b border-surface0 pb-2.5">
							1. Core Identity &amp; Availability
						</h4>
						<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
							<AdminField id="name" label="Display Name">
								<input
									id="name"
									name="name"
									value={form.name}
									onChange={handleChange}
									className="admin-input-modern"
								/>
							</AdminField>
							<AdminField id="location" label="Location">
								<input
									id="location"
									name="location"
									value={form.location}
									onChange={handleChange}
									className="admin-input-modern"
								/>
							</AdminField>
							<AdminField id="email" label="Primary Email">
								<input
									id="email"
									name="email"
									type="email"
									value={form.email}
									onChange={handleChange}
									className="admin-input-modern"
								/>
							</AdminField>
							<AdminField id="tagline" label="Short Tagline">
								<input
									id="tagline"
									name="tagline"
									value={form.tagline}
									onChange={handleChange}
									className="admin-input-modern"
								/>
							</AdminField>
						</div>

						<AdminField id="availability_status" label="Live Availability Beacon (Hero & /contact)">
							<input
								id="availability_status"
								name="availability_status"
								value={form.availability_status}
								onChange={handleChange}
								placeholder="Open to opportunities"
								className="admin-input-modern"
							/>
						</AdminField>

						<AdminField id="availability_note" label="/contact Availability Card Note">
							<textarea
								id="availability_note"
								name="availability_note"
								value={form.availability_note}
								onChange={handleChange}
								rows={2}
								className="admin-input-modern leading-relaxed font-sans"
							/>
						</AdminField>

						<div className="rounded-xl border border-surface0 bg-mantle/80 p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
							<div className="space-y-0.5 min-w-0">
								<p className="text-[11px] font-bold text-subtext1">
									Core Social Channels (GitHub &amp; LinkedIn)
								</p>
								<p className="text-[11px] text-subtext0 font-sans truncate">
									{profile?.social?.github || DEFAULT_PROFILE.github} ·{' '}
									{profile?.social?.linkedin || DEFAULT_PROFILE.linkedin}
								</p>
							</div>
							{onNavigateTab && (
								<button
									type="button"
									onClick={() => onNavigateTab('Socials')}
									className="cursor-pointer shrink-0 text-[11px] font-bold text-accent hover:underline"
								>
									Edit in Socials &amp; Links →
								</button>
							)}
						</div>
					</AdminCard>

					{/* 2. Hero Bio Summary */}
					<AdminCard className="space-y-4">
						<h4 className="text-xs font-bold uppercase tracking-widest text-accent border-b border-surface0 pb-2.5">
							2. Hero Bio Narrative
						</h4>
						<AdminField
							id="summary"
							label="Public Summary (Homepage & OG Meta)"
							hint={`${form.summary.length} chars`}
						>
							<textarea
								id="summary"
								name="summary"
								value={form.summary}
								onChange={handleChange}
								rows={4}
								className="admin-input-modern leading-relaxed font-sans"
							/>
						</AdminField>
					</AdminCard>

					{/* 3. Affiliation Ribbon */}
					<AdminCard className="space-y-4">
						<div className="flex flex-wrap items-center justify-between gap-2 border-b border-surface0 pb-2.5">
							<div>
								<h4 className="text-xs font-bold uppercase tracking-widest text-accent">
									3. Hero Affiliation Ribbon ({affiliations.length}/{MAX_AFFILIATIONS})
								</h4>
								<p className="text-[11px] font-sans text-subtext0 mt-0.5">
									Interactive badges below the Hero section.
								</p>
							</div>

							{!isAddingAff && !editingAffId && (
								<button
									type="button"
									onClick={handleStartAddAff}
									disabled={affiliations.length >= MAX_AFFILIATIONS}
									className="cursor-pointer inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-surface0 border border-surface0 hover:border-accent text-accent text-xs font-bold disabled:opacity-40"
								>
									<Plus className="w-3.5 h-3.5" />
									<span>Add Badge</span>
								</button>
							)}
						</div>

						{(isAddingAff || editingAffId) && (
							<div className="rounded-xl border border-accent/40 bg-mantle p-4 space-y-4">
								<div className="flex items-center justify-between border-b border-surface0 pb-2">
									<span className="text-xs font-bold text-text">
										{editingAffId ? 'Edit Affiliation' : 'New Affiliation'}
									</span>
									<button
										type="button"
										onClick={() => {
											setIsAddingAff(false);
											setEditingAffId(null);
										}}
										className="text-subtext0 hover:text-text cursor-pointer"
										aria-label="Cancel affiliation"
									>
										✕
									</button>
								</div>

								<div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
									<AdminField id="aff-title" label="Name / Organization">
										<input
											id="aff-title"
											value={itemForm.title}
											onChange={(e) => setItemForm((p) => ({ ...p, title: e.target.value }))}
											className="admin-input-modern"
										/>
									</AdminField>
									<AdminField id="aff-role" label="Role / Subtitle">
										<input
											id="aff-role"
											value={itemForm.role}
											onChange={(e) => setItemForm((p) => ({ ...p, role: e.target.value }))}
											className="admin-input-modern"
										/>
									</AdminField>
									<AdminField id="aff-status" label="Status Tag (Optional)">
										<input
											id="aff-status"
											value={itemForm.status ?? ''}
											onChange={(e) => setItemForm((p) => ({ ...p, status: e.target.value }))}
											placeholder="Past or blank"
											className="admin-input-modern"
										/>
									</AdminField>
									<AdminField id="aff-dates" label="Date Range">
										<input
											id="aff-dates"
											value={itemForm.date_range ?? ''}
											onChange={(e) => setItemForm((p) => ({ ...p, date_range: e.target.value }))}
											className="admin-input-modern"
										/>
									</AdminField>
									<AdminField id="aff-site" label="Website URL">
										<input
											id="aff-site"
											value={itemForm.website ?? ''}
											onChange={(e) => setItemForm((p) => ({ ...p, website: e.target.value }))}
											className="admin-input-modern"
										/>
									</AdminField>
								</div>

								<div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
									<AdminField id="aff-svg" label="Custom Icon SVG">
										<textarea
											id="aff-svg"
											value={itemForm.icon_svg ?? ''}
											onChange={(e) => setItemForm((p) => ({ ...p, icon_svg: e.target.value }))}
											rows={2}
											className="admin-input-modern font-mono text-xs"
										/>
									</AdminField>
									<AdminField id="aff-logo" label="Or Logo URL">
										<input
											id="aff-logo"
											value={itemForm.logo_url ?? ''}
											onChange={(e) => setItemForm((p) => ({ ...p, logo_url: e.target.value }))}
											placeholder="/logos/mulearn.svg"
											className="admin-input-modern"
										/>
									</AdminField>
								</div>

								<FileUpload
									onUploadSuccess={(url) => setItemForm((p) => ({ ...p, logo_url: url }))}
									label="Upload Logo File"
									helperText="SVG, PNG, or WebP logo file"
								/>

								<AdminField id="aff-details" label="Popover Details">
									<textarea
										id="aff-details"
										value={itemForm.details}
										onChange={(e) => setItemForm((p) => ({ ...p, details: e.target.value }))}
										rows={3}
										className="admin-input-modern font-sans"
									/>
								</AdminField>

								<div className="flex justify-end gap-2">
									<button
										type="button"
										onClick={() => {
											setIsAddingAff(false);
											setEditingAffId(null);
										}}
										className="cursor-pointer px-3 py-1.5 rounded-lg border border-surface0 text-xs text-subtext0"
									>
										Cancel
									</button>
									<button
										type="button"
										onClick={handleSaveAff}
										disabled={!itemForm.title.trim()}
										className="cursor-pointer px-4 py-1.5 rounded-lg bg-accent text-accent-fg text-xs font-bold disabled:opacity-50"
									>
										{editingAffId ? 'Update Badge' : 'Add to Ribbon'}
									</button>
								</div>
							</div>
						)}

						<div className="space-y-2">
							{affiliations.map((aff, idx) => (
								<div
									key={aff.id}
									className="p-3 rounded-xl border border-surface0 bg-mantle flex items-center justify-between gap-3"
								>
									<div className="flex items-center gap-3 min-w-0">
										{aff.logo_url ? (
											<div className="w-8 h-8 rounded bg-surface0 border border-surface0 flex items-center justify-center p-1 shrink-0">
												<Image
													src={aff.logo_url}
													alt={aff.title}
													width={24}
													height={24}
													unoptimized
													className="max-h-6 max-w-6 object-contain"
												/>
											</div>
										) : (
											<div className="w-8 h-8 rounded bg-surface0 border border-surface0 flex items-center justify-center text-[11px] font-bold text-accent shrink-0">
												{aff.title.slice(0, 2).toUpperCase()}
											</div>
										)}
										<div className="min-w-0">
											<div className="flex items-center gap-1.5">
												<span className="text-xs font-bold text-text truncate">{aff.title}</span>
												{aff.status && (
													<span className="text-[10px] text-subtext1">({aff.status})</span>
												)}
											</div>
											<p className="text-[11px] font-sans text-subtext0 truncate">{aff.role}</p>
										</div>
									</div>

									<div className="flex items-center gap-1 shrink-0">
										<button
											type="button"
											onClick={() => handleMoveAff(idx, 'up')}
											disabled={idx === 0}
											className="cursor-pointer p-1 rounded text-subtext1 hover:text-text disabled:opacity-30"
											aria-label="Move badge up"
										>
											<ChevronUp className="w-3.5 h-3.5" />
										</button>
										<button
											type="button"
											onClick={() => handleMoveAff(idx, 'down')}
											disabled={idx === affiliations.length - 1}
											className="cursor-pointer p-1 rounded text-subtext1 hover:text-text disabled:opacity-30"
											aria-label="Move badge down"
										>
											<ChevronDown className="w-3.5 h-3.5" />
										</button>
										<button
											type="button"
											onClick={() => handleEditAff(aff)}
											className="cursor-pointer p-1 rounded text-subtext1 hover:text-accent"
											aria-label="Edit badge"
										>
											<Pencil className="w-3.5 h-3.5" />
										</button>
										<button
											type="button"
											onClick={() => setDeleteAffTarget(aff)}
											className="cursor-pointer p-1 rounded text-subtext1 hover:text-red"
											aria-label="Delete badge"
										>
											<Trash2 className="w-3.5 h-3.5" />
										</button>
									</div>
								</div>
							))}
						</div>
					</AdminCard>

					{/* 4. Resume Storage */}
					<AdminCard className="space-y-4">
						<h4 className="text-xs font-bold uppercase tracking-widest text-accent border-b border-surface0 pb-2.5">
							4. Resume PDF Document
						</h4>
						<AdminField id="resume" label="Direct Resume URL">
							<div className="flex gap-2">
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
										className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-surface0 bg-surface0 text-xs font-bold text-text hover:text-accent hover:border-accent shrink-0"
									>
										<FileText className="w-3.5 h-3.5" />
										<ExternalLink className="w-3 h-3" />
									</a>
								)}
							</div>
						</AdminField>
						<FileUpload
							onUploadSuccess={handleResumeUploadSuccess}
							accept="application/pdf"
							label="Upload Resume PDF"
							helperText="Stored in Supabase portfolio_media bucket"
						/>
					</AdminCard>
				</form>

				{/* Live Preview Column */}
				{showPreview && (
					<div className="xl:col-span-6 xl:sticky xl:top-24 self-start space-y-4">
						<LivePreviewFrame
							title={
								previewRoute === '/'
									? 'Live Homepage Hero & Ribbon'
									: 'Live /contact Direct Channels Card'
							}
							routeBadge={previewRoute}
						>
							<div className="space-y-5">
								{/* Switcher between / and /contact */}
								<div className="flex items-center gap-1 rounded-lg border border-surface0 bg-mantle p-1 text-xs max-w-xs">
									<button
										type="button"
										onClick={() => setPreviewRoute('/')}
										className={`flex-1 rounded-md px-2.5 py-1.5 font-medium transition-colors ${
											previewRoute === '/'
												? 'bg-base text-accent shadow-sm'
												: 'text-subtext0 hover:text-text'
										}`}
									>
										Homepage (/)
									</button>
									<button
										type="button"
										onClick={() => setPreviewRoute('/contact')}
										className={`flex-1 rounded-md px-2.5 py-1.5 font-medium transition-colors ${
											previewRoute === '/contact'
												? 'bg-base text-accent shadow-sm'
												: 'text-subtext0 hover:text-text'
										}`}
									>
										Contact (/contact)
									</button>
								</div>

								{previewRoute === '/' ? (
									<div className="space-y-6">
										<Header
											name={form.name}
											tagline={form.tagline}
											location={form.location}
											status={form.availability_status.trim() || DEFAULT_PROFILE.availabilityStatus}
											summary={form.summary}
											email={form.email}
											github={profile?.social?.github || DEFAULT_PROFILE.github}
											linkedin={profile?.social?.linkedin || DEFAULT_PROFILE.linkedin}
											resume={form.resume}
										/>
										<AffiliationRibbon items={affiliations} />
									</div>
								) : (
									<div className="rounded-xl border border-surface0 bg-base p-6 shadow-lg space-y-5 max-w-xl">
										<div className="space-y-1 border-b border-surface0 pb-4">
											<h2 className="text-lg font-bold text-text font-mono">Direct Channels</h2>
											<p className="text-xs text-subtext0">
												Direct lines of communication and current availability.
											</p>
										</div>

										<div className="p-4 rounded-xl bg-surface0/30 border border-surface0 space-y-2">
											<div className="flex items-center gap-2 text-xs font-mono text-green font-semibold">
												<span className="w-2 h-2 rounded-full bg-green inline-block animate-pulse" />
												<span>
													{form.availability_status.trim() || DEFAULT_PROFILE.availabilityStatus}
												</span>
											</div>
											<p className="text-xs sm:text-[13px] font-sans text-subtext0 leading-relaxed">
												{form.availability_note.trim() || DEFAULT_PROFILE.availabilityNote}
											</p>
										</div>

										<div className="grid grid-cols-1 gap-2.5 text-xs">
											<div className="rounded-lg border border-surface0 bg-mantle px-3.5 py-2.5 flex items-center justify-between">
												<span className="text-subtext0">Direct Email</span>
												<span className="text-text font-semibold">{form.email}</span>
											</div>
											<div className="rounded-lg border border-surface0 bg-mantle px-3.5 py-2.5 flex items-center justify-between">
												<span className="text-subtext0">GitHub</span>
												<span className="text-text font-semibold truncate max-w-[240px]">
													{profile?.social?.github || DEFAULT_PROFILE.github}
												</span>
											</div>
											<div className="rounded-lg border border-surface0 bg-mantle px-3.5 py-2.5 flex items-center justify-between">
												<span className="text-subtext0">LinkedIn</span>
												<span className="text-text font-semibold truncate max-w-[240px]">
													{profile?.social?.linkedin || DEFAULT_PROFILE.linkedin}
												</span>
											</div>
										</div>
									</div>
								)}
							</div>
						</LivePreviewFrame>
					</div>
				)}
			</div>

			<ConfirmDeleteModal
				open={Boolean(deleteAffTarget)}
				title="Remove Affiliation Badge?"
				itemName={deleteAffTarget?.title}
				description="Removes this badge from your Hero affiliation ribbon once saved."
				onCancel={() => setDeleteAffTarget(null)}
				onConfirm={handleConfirmDeleteAff}
			/>
		</div>
	);
}
