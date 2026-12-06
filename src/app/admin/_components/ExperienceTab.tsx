'use client';

import {
	Briefcase,
	ChevronDown,
	ChevronUp,
	ExternalLink,
	Loader2,
	Pencil,
	Plus,
	Save,
	Trash2,
	X,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import type React from 'react';
import { useEffect, useState, useTransition } from 'react';
import {
	deleteExperienceAction,
	saveExperienceAction,
	updateExperienceOrderAction,
} from '@/app/actions';
import type { Experience } from '@/types';
import {
	AdminCard,
	AdminField,
	AdminSectionToolbar,
	DragHandle,
	SortableEntityList,
	SortableRowWrapper,
} from './shared/AdminPrimitives';
import { ConfirmDeleteModal } from './shared/ConfirmDeleteModal';
import { useAdminToast } from './shared/ToastProvider';

type Props = {
	experiences: Experience[];
	onItemsChange?: (items: Experience[]) => void;
};

const EMPTY: Partial<Experience> = {
	company: '',
	role: '',
	employment_type: '',
	start_date: '',
	end_date: '',
	description: '',
	bullets: [],
	tags: [],
	certificate_url: '',
	recommendation_url: '',
	repo_url: '',
	related_projects: [],
};

export function ExperienceTab({ experiences, onItemsChange }: Props) {
	const router = useRouter();
	const { showToast } = useAdminToast();
	const [items, setItems] = useState(experiences);
	const [editing, setEditing] = useState<Partial<Experience> | null>(null);
	const [deleteTarget, setDeleteTarget] = useState<Experience | null>(null);
	const [isPending, startTransition] = useTransition();

	useEffect(() => {
		setItems(experiences);
	}, [experiences]);

	function syncItems(next: Experience[]) {
		setItems(next);
		onItemsChange?.(next);
	}

	function handleReorder(newItems: Experience[]) {
		syncItems(newItems);
		startTransition(async () => {
			try {
				await updateExperienceOrderAction(
					newItems.map((item, index) => ({ id: item.id, order: index })),
				);
				showToast('Experience order updated.', 'success');
				router.refresh();
			} catch {
				showToast('Failed to update experience order.', 'error');
			}
		});
	}

	function handleMove(index: number, direction: 'up' | 'down') {
		const targetIndex = direction === 'up' ? index - 1 : index + 1;
		if (targetIndex < 0 || targetIndex >= items.length) return;
		const reordered = [...items];
		const [moved] = reordered.splice(index, 1);
		reordered.splice(targetIndex, 0, moved);
		handleReorder(reordered);
	}

	function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
		const { name, value } = e.target;
		setEditing((prev) =>
			prev
				? {
						...prev,
						[name]:
							name === 'bullets' || name === 'tags' || name === 'related_projects'
								? value.split('\n')
								: name === 'order'
									? Number(value)
									: value,
					}
				: prev,
		);
	}

	function handleSave(e: React.FormEvent) {
		e.preventDefault();
		if (!editing) return;
		const cleaned: Partial<Experience> = {
			...editing,
			bullets: (editing.bullets ?? []).map((v) => v.trim()).filter(Boolean),
			tags: (editing.tags ?? []).map((v) => v.trim()).filter(Boolean),
			related_projects: (editing.related_projects ?? []).map((v) => v.trim()).filter(Boolean),
		};

		startTransition(async () => {
			try {
				await saveExperienceAction(cleaned);
				showToast('Experience saved and published.', 'success');
				if (cleaned.id) {
					syncItems(
						items.map((item) =>
							item.id === cleaned.id ? ({ ...item, ...cleaned } as Experience) : item,
						),
					);
				} else {
					syncItems([
						...items,
						{
							id: `temp-${Date.now()}`,
							company: cleaned.company || '',
							role: cleaned.role || '',
							employment_type: cleaned.employment_type || '',
							start_date: cleaned.start_date || '',
							end_date: cleaned.end_date || '',
							description: cleaned.description || '',
							bullets: cleaned.bullets || [],
							tags: cleaned.tags || [],
							certificate_url: cleaned.certificate_url || '',
							recommendation_url: cleaned.recommendation_url || '',
							repo_url: cleaned.repo_url || '',
							related_projects: cleaned.related_projects || [],
							order: cleaned.order ?? items.length,
						},
					]);
				}
				setEditing(null);
				router.refresh();
			} catch {
				showToast('Error saving experience.', 'error');
			}
		});
	}

	function handleConfirmDelete() {
		if (!deleteTarget) return;
		const targetId = deleteTarget.id;
		startTransition(async () => {
			try {
				await deleteExperienceAction(targetId);
				syncItems(items.filter((i) => i.id !== targetId));
				if (editing?.id === targetId) setEditing(null);
				setDeleteTarget(null);
				showToast('Position deleted.', 'success');
				router.refresh();
			} catch {
				showToast('Failed to delete position.', 'error');
			}
		});
	}

	return (
		<div className="space-y-6 font-mono">
			<AdminSectionToolbar
				icon={<Briefcase className="w-4 h-4" />}
				title="Experience & Leadership Roles"
				count={items.length}
				liveHref="/experience"
				liveLabel="View /experience"
				actions={
					<button
						type="button"
						onClick={() => setEditing({ ...EMPTY, order: items.length })}
						className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3.5 py-2 text-xs font-semibold text-accent-fg hover:brightness-110 active:scale-[0.98] transition-all"
					>
						<Plus className="w-3.5 h-3.5" />
						<span>New Position</span>
					</button>
				}
			/>

			{editing && (
				<form onSubmit={handleSave}>
					<AdminCard className="p-5 sm:p-6 space-y-5 border-accent/40">
						<div className="flex items-center justify-between border-b border-surface0/80 pb-4">
							<div className="flex items-center gap-2">
								<Briefcase className="w-4 h-4 text-accent" />
								<h3 className="text-sm font-bold text-text uppercase tracking-wider">
									{editing.id ? 'Edit Position' : 'Create New Position'}
								</h3>
							</div>
							<button
								type="button"
								onClick={() => setEditing(null)}
								aria-label="Close position editor"
								className="p-1.5 rounded-lg text-subtext0 hover:text-text hover:bg-surface0 transition-colors"
							>
								<X className="w-4 h-4" />
							</button>
						</div>

						<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
							<AdminField id="exp-company" label="Organization / Company *">
								<input
									id="exp-company"
									name="company"
									required
									value={editing.company ?? ''}
									onChange={handleChange}
									placeholder="GTech MuLearn"
									className="admin-input-modern"
								/>
							</AdminField>

							<AdminField id="exp-role" label="Role / Title *">
								<input
									id="exp-role"
									name="role"
									required
									value={editing.role ?? ''}
									onChange={handleChange}
									placeholder="Frontend Engineer Intern"
									className="admin-input-modern"
								/>
							</AdminField>

							<AdminField id="exp-type" label="Employment Type">
								<input
									id="exp-type"
									name="employment_type"
									value={editing.employment_type ?? ''}
									onChange={handleChange}
									placeholder="Internship, Full-time, Remote, Hybrid"
									className="admin-input-modern"
								/>
							</AdminField>

							<div className="grid grid-cols-2 gap-3">
								<AdminField id="exp-start" label="Start Date *">
									<input
										id="exp-start"
										name="start_date"
										required
										value={editing.start_date ?? ''}
										onChange={handleChange}
										placeholder="Jun 2024"
										className="admin-input-modern"
									/>
								</AdminField>

								<AdminField id="exp-end" label="End Date">
									<input
										id="exp-end"
										name="end_date"
										value={editing.end_date ?? ''}
										onChange={handleChange}
										placeholder="Present (or date)"
										className="admin-input-modern"
									/>
								</AdminField>
							</div>

							<AdminField id="exp-repo" label="Repository URL">
								<input
									id="exp-repo"
									name="repo_url"
									value={editing.repo_url ?? ''}
									onChange={handleChange}
									placeholder="https://github.com/..."
									className="admin-input-modern"
								/>
							</AdminField>

							<AdminField id="exp-cert" label="Certificate / Letter URL">
								<input
									id="exp-cert"
									name="certificate_url"
									value={editing.certificate_url ?? ''}
									onChange={handleChange}
									placeholder="https://..."
									className="admin-input-modern"
								/>
							</AdminField>

							<AdminField id="exp-rec" label="Recommendation Letter URL">
								<input
									id="exp-rec"
									name="recommendation_url"
									value={editing.recommendation_url ?? ''}
									onChange={handleChange}
									placeholder="https://..."
									className="admin-input-modern"
								/>
							</AdminField>
						</div>

						<AdminField id="exp-desc" label="Summary Description (Optional)">
							<textarea
								id="exp-desc"
								name="description"
								value={editing.description ?? ''}
								onChange={handleChange}
								rows={2}
								placeholder="Short overview of your role and impact..."
								className="admin-input-modern leading-relaxed"
							/>
						</AdminField>

						<AdminField id="exp-bullets" label="Key Achievements & Responsibilities (One per line)">
							<textarea
								id="exp-bullets"
								name="bullets"
								value={(editing.bullets ?? []).join('\n')}
								onChange={handleChange}
								rows={4}
								placeholder="Engineered interactive Discord bots for community onboarding"
								className="admin-input-modern leading-relaxed"
							/>
						</AdminField>

						<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
							<AdminField id="exp-tags" label="Technologies Used (One per line)">
								<textarea
									id="exp-tags"
									name="tags"
									value={(editing.tags ?? []).join('\n')}
									onChange={handleChange}
									rows={3}
									placeholder="Next.js&#10;TypeScript&#10;TailwindCSS"
									className="admin-input-modern leading-relaxed"
								/>
							</AdminField>

							<AdminField id="exp-related" label="Related Project Slugs (One per line)">
								<textarea
									id="exp-related"
									name="related_projects"
									value={(editing.related_projects ?? []).join('\n')}
									onChange={handleChange}
									rows={3}
									placeholder="signbridge-ai"
									className="admin-input-modern leading-relaxed"
								/>
							</AdminField>
						</div>

						<div className="flex items-center justify-end gap-2 pt-4 border-t border-surface0/80">
							<button
								type="button"
								onClick={() => setEditing(null)}
								className="px-4 py-2 rounded-lg border border-surface0 text-xs font-medium text-subtext0 hover:text-text hover:bg-surface0/40 transition-colors"
							>
								Cancel
							</button>
							<button
								type="submit"
								disabled={isPending}
								className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-2 text-xs font-semibold text-accent-fg hover:brightness-110 transition-all disabled:opacity-50"
							>
								{isPending ? (
									<Loader2 className="w-3.5 h-3.5 animate-spin" />
								) : (
									<Save className="w-3.5 h-3.5" />
								)}
								<span>Save Position</span>
							</button>
						</div>
					</AdminCard>
				</form>
			)}

			<SortableEntityList
				items={items}
				onReorder={handleReorder}
				emptyText="No experience entries yet. Click New Position to add a role."
				renderItem={(ex, idx) => (
					<SortableRowWrapper key={ex.id} id={ex.id}>
						{({ attributes, listeners }) => (
							<>
								<div className="flex items-start gap-3 min-w-0 flex-1">
									<div className="pt-0.5 shrink-0 flex items-center gap-1.5">
										<DragHandle attributes={attributes} listeners={listeners} />
										<span className="rounded bg-mantle border border-surface0 px-1.5 py-0.5 text-[10px] font-bold text-subtext0">
											#{idx + 1}
										</span>
									</div>
									<div className="min-w-0 space-y-1">
										<div className="flex flex-wrap items-center gap-2">
											<h4 className="text-sm font-bold text-text">{ex.role}</h4>
											{ex.employment_type && (
												<span className="rounded-md bg-mantle border border-surface0 px-2 py-0.5 text-[10px] text-accent">
													{ex.employment_type}
												</span>
											)}
										</div>
										<p className="text-xs text-subtext0">
											<span className="font-semibold text-subtext1">{ex.company}</span>
											<span className="mx-1.5 text-surface2">•</span>
											<span>
												{ex.start_date} – {ex.end_date || 'Present'}
											</span>
										</p>
										{ex.tags?.length > 0 && (
											<div className="flex flex-wrap gap-1 pt-1">
												{ex.tags.slice(0, 6).map((tag) => (
													<span
														key={tag}
														className="rounded bg-mantle border border-surface0/70 px-1.5 py-0.5 text-[10px] text-subtext1"
													>
														{tag}
													</span>
												))}
											</div>
										)}
									</div>
								</div>

								<div className="flex items-center gap-1 shrink-0">
									<button
										type="button"
										onClick={() => handleMove(idx, 'up')}
										disabled={idx === 0 || isPending}
										aria-label={`Move ${ex.role} up`}
										className="p-1.5 rounded-lg text-subtext0 hover:text-text hover:bg-surface0/60 disabled:opacity-30 transition-colors"
									>
										<ChevronUp className="w-4 h-4" />
									</button>
									<button
										type="button"
										onClick={() => handleMove(idx, 'down')}
										disabled={idx === items.length - 1 || isPending}
										aria-label={`Move ${ex.role} down`}
										className="p-1.5 rounded-lg text-subtext0 hover:text-text hover:bg-surface0/60 disabled:opacity-30 transition-colors"
									>
										<ChevronDown className="w-4 h-4" />
									</button>
									{ex.repo_url && (
										<a
											href={ex.repo_url}
											target="_blank"
											rel="noreferrer"
											aria-label="Open repository"
											className="p-2 rounded-lg text-subtext0 hover:text-accent hover:bg-surface0/40 transition-colors"
										>
											<ExternalLink className="w-3.5 h-3.5" />
										</a>
									)}
									<button
										type="button"
										onClick={() => setEditing(ex)}
										aria-label={`Edit ${ex.role}`}
										className="p-2 rounded-lg text-subtext0 hover:text-accent hover:bg-accent/10 transition-colors"
									>
										<Pencil className="w-4 h-4" />
									</button>
									<button
										type="button"
										onClick={() => setDeleteTarget(ex)}
										aria-label={`Delete ${ex.role}`}
										className="p-2 rounded-lg text-subtext0 hover:text-red hover:bg-red/10 transition-colors"
									>
										<Trash2 className="w-4 h-4" />
									</button>
								</div>
							</>
						)}
					</SortableRowWrapper>
				)}
			/>

			<ConfirmDeleteModal
				open={Boolean(deleteTarget)}
				title="Delete Experience"
				itemName={deleteTarget ? `${deleteTarget.role} at ${deleteTarget.company}` : undefined}
				description="This permanently removes the position from your homepage and /experience timeline."
				isDeleting={isPending}
				onCancel={() => setDeleteTarget(null)}
				onConfirm={handleConfirmDelete}
			/>
		</div>
	);
}
