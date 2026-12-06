'use client';

import {
	Check,
	ChevronDown,
	ChevronUp,
	Edit3,
	Globe,
	Link2,
	Loader2,
	Plus,
	Save,
	Trash2,
	X,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useTransition } from 'react';
import {
	deleteFooterLinkAction,
	saveFooterLinkAction,
	saveProfileAction,
	updateFooterLinksOrderAction,
} from '@/app/actions';
import { SOCIAL_PLATFORM_ICONS, SocialCardsGrid } from '@/components/socials/SocialCardsGrid';
import { DEFAULT_PROFILE } from '@/lib/defaults';
import { detectPlatform, resolveSocialLinks } from '@/lib/socials';
import type { FooterLink, Profile } from '@/types';
import {
	AdminCard,
	AdminField,
	AdminSectionToolbar,
	DragHandle,
	LivePreviewFrame,
	SortableEntityList,
	SortableRowWrapper,
} from './shared/AdminPrimitives';
import { ConfirmDeleteModal } from './shared/ConfirmDeleteModal';
import { useAdminToast } from './shared/ToastProvider';

type Props = {
	profile: Profile | null;
	links: FooterLink[];
};

type EditingLink = Partial<FooterLink>;

/**
 * Manages core social accounts (GitHub, LinkedIn, X, Instagram), `/socials` subtitle,
 * and a flat sortable list of additional platform links with auto-detected platform icons.
 */
export function SocialsTab({ profile, links }: Props) {
	const router = useRouter();
	const { showToast } = useAdminToast();
	const [isPending, startTransition] = useTransition();

	const [coreForm, setCoreForm] = useState({
		github: profile?.social?.github ?? '',
		linkedin: profile?.social?.linkedin ?? '',
		x: profile?.social?.x ?? profile?.social?.twitter ?? '',
		instagram: profile?.social?.instagram ?? '',
		socials_subtitle: profile?.social?.socials_subtitle ?? DEFAULT_PROFILE.socialsSubtitle,
	});

	const [items, setItems] = useState(links);
	const [editing, setEditing] = useState<EditingLink | null>(null);
	const [deleteTarget, setDeleteTarget] = useState<FooterLink | null>(null);
	const [showPreview, setShowPreview] = useState(true);

	useEffect(() => {
		setCoreForm({
			github: profile?.social?.github ?? '',
			linkedin: profile?.social?.linkedin ?? '',
			x: profile?.social?.x ?? profile?.social?.twitter ?? '',
			instagram: profile?.social?.instagram ?? '',
			socials_subtitle: profile?.social?.socials_subtitle ?? DEFAULT_PROFILE.socialsSubtitle,
		});
	}, [profile]);

	useEffect(() => {
		setItems(links);
	}, [links]);

	function persistOrder(nextItems: FooterLink[]) {
		const reindexed = nextItems.map((item, idx) => ({ ...item, order: idx }));
		setItems(reindexed);
		const updates = reindexed.map((item, idx) => ({ id: item.id, order: idx }));
		startTransition(async () => {
			try {
				await updateFooterLinksOrderAction(updates);
				showToast('Social link order updated.', 'success');
				router.refresh();
			} catch {
				showToast('Failed to update link order.', 'error');
			}
		});
	}

	function handleMoveLink(index: number, direction: 'up' | 'down') {
		const targetIndex = direction === 'up' ? index - 1 : index + 1;
		if (targetIndex < 0 || targetIndex >= items.length) return;
		const next = [...items];
		const [moved] = next.splice(index, 1);
		next.splice(targetIndex, 0, moved);
		persistOrder(next);
	}

	function handleSaveCore(e: React.FormEvent) {
		e.preventDefault();
		startTransition(async () => {
			try {
				await saveProfileAction({
					social: {
						github: coreForm.github,
						linkedin: coreForm.linkedin,
						x: coreForm.x,
						instagram: coreForm.instagram,
						socials_subtitle: coreForm.socials_subtitle,
					},
				});
				showToast('Core social profiles & /socials subtitle updated.', 'success');
				router.refresh();
			} catch {
				showToast('Failed to save social profiles.', 'error');
			}
		});
	}

	function handleSaveLink(e: React.FormEvent) {
		e.preventDefault();
		if (!editing) return;
		const payload: Partial<FooterLink> = {
			...editing,
			category: editing.category?.trim() || 'Social',
			label: editing.label?.trim() || '',
			url: editing.url?.trim() || '',
		};
		startTransition(async () => {
			try {
				await saveFooterLinkAction(payload);
				showToast('Platform link saved and published to /socials.', 'success');
				setEditing(null);
				router.refresh();
			} catch {
				showToast('Failed to save platform link.', 'error');
			}
		});
	}

	function handleConfirmDelete() {
		if (!deleteTarget) return;
		const id = deleteTarget.id;
		startTransition(async () => {
			try {
				await deleteFooterLinkAction(id);
				setItems((prev) => prev.filter((item) => item.id !== id));
				showToast('Platform link deleted.', 'success');
				setDeleteTarget(null);
				router.refresh();
			} catch {
				showToast('Failed to delete platform link.', 'error');
			}
		});
	}

	const previewProfile: Profile = {
		id: profile?.id || 'main',
		name: profile?.name || 'Harshil P',
		tagline: profile?.tagline || 'CS Student & Builder',
		summary: profile?.summary || '',
		location: profile?.location || 'Kerala, India',
		email: profile?.email || 'harshilp1234@gmail.com',
		resume: profile?.resume,
		social: {
			...(profile?.social ?? {}),
			github: coreForm.github,
			linkedin: coreForm.linkedin,
			x: coreForm.x,
			instagram: coreForm.instagram,
			socials_subtitle: coreForm.socials_subtitle,
		},
	};
	const previewCards = resolveSocialLinks(previewProfile, items);

	const editingPlatform = editing
		? detectPlatform(editing.label ?? '', editing.url ?? '')
		: 'globe';
	const EditingPreviewIcon = SOCIAL_PLATFORM_ICONS[editingPlatform] || Globe;

	return (
		<div className="space-y-6 font-mono">
			<AdminSectionToolbar
				icon={<Link2 className="w-5 h-5" />}
				title="Socials Hub & Drawer Links"
				count={previewCards.length}
				liveHref="/socials"
				liveLabel="View /socials"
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
							type="button"
							onClick={() =>
								setEditing({
									category: 'Social',
									label: '',
									url: '',
									order: items.length,
								})
							}
							className="cursor-pointer inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-bold uppercase tracking-wider text-accent-fg hover:brightness-110 transition-all"
						>
							<Plus className="w-3.5 h-3.5" />
							<span>Add Platform Link</span>
						</button>
					</div>
				}
			/>

			<div className={`grid grid-cols-1 gap-6 ${showPreview ? 'xl:grid-cols-12' : ''}`}>
				{/* Left Column: Editors */}
				<div className={`space-y-6 ${showPreview ? 'xl:col-span-6' : ''}`}>
					{/* 1. Core Social Accounts */}
					<AdminCard>
						<form onSubmit={handleSaveCore} className="space-y-4">
							<div className="flex items-center justify-between border-b border-surface0 pb-3">
								<div>
									<h4 className="text-xs font-bold uppercase tracking-wider text-accent">
										Core Socials &amp; Page Subtitle
									</h4>
									<p className="text-[11px] font-sans text-subtext0 mt-0.5">
										Rendered at the top of /socials, /about, and Hero links.
									</p>
								</div>
								<button
									type="submit"
									disabled={isPending}
									className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-accent px-3.5 py-1.5 text-xs font-bold text-accent-fg hover:brightness-110 disabled:opacity-50"
								>
									{isPending ? (
										<Loader2 className="w-3.5 h-3.5 animate-spin" />
									) : (
										<Save className="w-3.5 h-3.5" />
									)}
									<span>Save Core</span>
								</button>
							</div>

							<div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
								<AdminField id="soc-github" label="GitHub URL">
									<input
										id="soc-github"
										value={coreForm.github}
										onChange={(e) => setCoreForm((p) => ({ ...p, github: e.target.value }))}
										placeholder="https://github.com/erzer12"
										className="admin-input-modern"
									/>
								</AdminField>
								<AdminField id="soc-linkedin" label="LinkedIn URL">
									<input
										id="soc-linkedin"
										value={coreForm.linkedin}
										onChange={(e) => setCoreForm((p) => ({ ...p, linkedin: e.target.value }))}
										placeholder="https://linkedin.com/in/..."
										className="admin-input-modern"
									/>
								</AdminField>
								<AdminField id="soc-x" label="X / Twitter URL">
									<input
										id="soc-x"
										value={coreForm.x}
										onChange={(e) => setCoreForm((p) => ({ ...p, x: e.target.value }))}
										placeholder="https://x.com/..."
										className="admin-input-modern"
									/>
								</AdminField>
								<AdminField id="soc-ig" label="Instagram URL">
									<input
										id="soc-ig"
										value={coreForm.instagram}
										onChange={(e) => setCoreForm((p) => ({ ...p, instagram: e.target.value }))}
										placeholder="https://instagram.com/..."
										className="admin-input-modern"
									/>
								</AdminField>
							</div>

							<AdminField id="soc-sub" label="/socials Intro Subtitle">
								<input
									id="soc-sub"
									value={coreForm.socials_subtitle}
									onChange={(e) => setCoreForm((p) => ({ ...p, socials_subtitle: e.target.value }))}
									className="admin-input-modern"
								/>
							</AdminField>
						</form>
					</AdminCard>

					{/* Add / Edit Platform Form */}
					{editing && (
						<AdminCard className="border-accent/50">
							<form onSubmit={handleSaveLink} className="space-y-4">
								<div className="flex items-center justify-between border-b border-surface0 pb-3">
									<div className="flex items-center gap-2.5">
										<div className="w-7 h-7 rounded-md bg-surface0 flex items-center justify-center text-accent">
											<EditingPreviewIcon className="w-4 h-4" />
										</div>
										<div>
											<span className="text-xs font-bold uppercase tracking-wider text-text block">
												{editing.id ? 'Edit Platform Link' : 'Add Platform Link'}
											</span>
											<span className="text-[10px] text-subtext0">
												Detected icon: {editingPlatform}
											</span>
										</div>
									</div>
									<button
										type="button"
										onClick={() => setEditing(null)}
										className="p-1 text-subtext0 hover:text-text cursor-pointer"
										aria-label="Close form"
									>
										<X className="w-4 h-4" />
									</button>
								</div>

								<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
									<AdminField id="link-label" label="Platform Name *">
										<input
											id="link-label"
											required
											value={editing.label ?? ''}
											onChange={(e) => setEditing((p) => (p ? { ...p, label: e.target.value } : p))}
											placeholder="Kaggle, CodeChef, Hashnode..."
											className="admin-input-modern"
										/>
									</AdminField>

									<AdminField id="link-url" label="Profile URL *">
										<input
											id="link-url"
											required
											value={editing.url ?? ''}
											onChange={(e) => setEditing((p) => (p ? { ...p, url: e.target.value } : p))}
											placeholder="https://huggingface.co/erzer12"
											className="admin-input-modern"
										/>
									</AdminField>
								</div>

								<div className="flex items-center justify-end gap-2 pt-2 border-t border-surface0">
									<button
										type="button"
										onClick={() => setEditing(null)}
										className="cursor-pointer px-3.5 py-1.5 rounded-lg border border-surface0 text-xs font-semibold text-subtext0 hover:text-text"
									>
										Cancel
									</button>
									<button
										type="submit"
										disabled={isPending}
										className="cursor-pointer inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-accent text-accent-fg text-xs font-bold hover:brightness-110 disabled:opacity-50"
									>
										<Check className="w-3.5 h-3.5" />
										<span>Save Link</span>
									</button>
								</div>
							</form>
						</AdminCard>
					)}

					{/* 2. Ordered Platform Links */}
					<AdminCard className="space-y-4">
						<div className="flex flex-wrap items-center justify-between gap-2 border-b border-surface0 pb-3">
							<div>
								<h4 className="text-xs font-bold uppercase tracking-wider text-accent">
									Social &amp; Profile Links ({items.length})
								</h4>
								<p className="text-[11px] font-sans text-subtext0 mt-0.5">
									Drag or use ↑ / ↓ arrows to reorder cards on /socials and links in Nav Drawer.
								</p>
							</div>
						</div>

						<SortableEntityList
							items={items}
							onReorder={persistOrder}
							emptyText="No extra platform links added yet. Click Add Platform Link above."
							renderItem={(link, idx) => {
								const platform = detectPlatform(link.label, link.url);
								const RowIcon = SOCIAL_PLATFORM_ICONS[platform] || Globe;
								return (
									<SortableRowWrapper key={link.id} id={link.id}>
										{({ attributes, listeners }) => (
											<>
												<div className="flex items-center gap-3 min-w-0 flex-1">
													<div className="flex items-center gap-1.5 shrink-0">
														<DragHandle attributes={attributes} listeners={listeners} />
														<span className="rounded bg-mantle border border-surface0 px-1.5 py-0.5 text-[10px] font-bold text-subtext0">
															#{idx + 1}
														</span>
													</div>
													<div className="w-8 h-8 rounded-lg bg-surface0 border border-surface0 flex items-center justify-center text-accent shrink-0">
														<RowIcon className="w-4 h-4" />
													</div>
													<div className="min-w-0">
														<div className="text-xs font-bold text-text truncate">{link.label}</div>
														<div className="text-[11px] text-subtext0 truncate">{link.url}</div>
													</div>
												</div>
												<div className="flex items-center gap-1 shrink-0">
													<button
														type="button"
														onClick={() => handleMoveLink(idx, 'up')}
														disabled={idx === 0 || isPending}
														aria-label={`Move ${link.label} up`}
														className="cursor-pointer p-1.5 rounded-lg text-subtext0 hover:text-text hover:bg-surface0/60 disabled:opacity-30"
													>
														<ChevronUp className="w-3.5 h-3.5" />
													</button>
													<button
														type="button"
														onClick={() => handleMoveLink(idx, 'down')}
														disabled={idx === items.length - 1 || isPending}
														aria-label={`Move ${link.label} down`}
														className="cursor-pointer p-1.5 rounded-lg text-subtext0 hover:text-text hover:bg-surface0/60 disabled:opacity-30"
													>
														<ChevronDown className="w-3.5 h-3.5" />
													</button>
													<button
														type="button"
														onClick={() => setEditing({ ...link })}
														className="cursor-pointer p-1.5 rounded-lg border border-surface0 text-subtext0 hover:text-accent hover:border-accent"
														aria-label={`Edit ${link.label}`}
													>
														<Edit3 className="w-3.5 h-3.5" />
													</button>
													<button
														type="button"
														onClick={() => setDeleteTarget(link)}
														className="cursor-pointer p-1.5 rounded-lg border border-red/30 bg-red/10 text-red hover:bg-red/20"
														aria-label={`Delete ${link.label}`}
													>
														<Trash2 className="w-3.5 h-3.5" />
													</button>
												</div>
											</>
										)}
									</SortableRowWrapper>
								);
							}}
						/>
					</AdminCard>
				</div>

				{/* Right Column: Sticky Live Preview */}
				{showPreview && (
					<div className="xl:col-span-6 xl:sticky xl:top-24 self-start">
						<LivePreviewFrame title="Live /socials Bento View" routeBadge="/socials">
							<SocialCardsGrid
								subtitle={coreForm.socials_subtitle}
								items={previewCards}
								email={profile?.email || 'harshilp1234@gmail.com'}
							/>
						</LivePreviewFrame>
					</div>
				)}
			</div>

			<ConfirmDeleteModal
				open={Boolean(deleteTarget)}
				title="Delete Platform Link?"
				itemName={deleteTarget ? `${deleteTarget.label} (${deleteTarget.url})` : undefined}
				isDeleting={isPending}
				onCancel={() => setDeleteTarget(null)}
				onConfirm={handleConfirmDelete}
			/>
		</div>
	);
}
