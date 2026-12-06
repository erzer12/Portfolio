'use client';

import { ExternalLink, Loader2, Pencil, Plus, Save, Trash2, Trophy, X } from 'lucide-react';
import type React from 'react';
import { useEffect, useState, useTransition } from 'react';
import {
	deleteAchievementAction,
	saveAchievementAction,
	updateAchievementsOrderAction,
} from '@/app/actions';
import type { Achievement } from '@/types';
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
	achievements: Achievement[];
	onItemsChange?: (items: Achievement[]) => void;
};

const EMPTY: Partial<Achievement> = {
	title: '',
	description: '',
	date: '',
	url: '',
};

export function AchievementsTab({ achievements, onItemsChange }: Props) {
	const { showToast } = useAdminToast();
	const [items, setItems] = useState(achievements);
	const [editing, setEditing] = useState<Partial<Achievement> | null>(null);
	const [deleteTarget, setDeleteTarget] = useState<Achievement | null>(null);
	const [isPending, startTransition] = useTransition();

	useEffect(() => {
		setItems(achievements);
	}, [achievements]);

	function syncItems(next: Achievement[]) {
		setItems(next);
		onItemsChange?.(next);
	}

	function handleReorder(newItems: Achievement[]) {
		syncItems(newItems);
		startTransition(async () => {
			try {
				await updateAchievementsOrderAction(
					newItems.map((item, index) => ({ id: item.id, order: index })),
				);
				showToast('Achievements order saved.', 'success');
			} catch {
				showToast('Failed to update achievements order.', 'error');
			}
		});
	}

	function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
		const { name, value } = e.target;
		setEditing((prev) =>
			prev ? { ...prev, [name]: name === 'order' ? Number(value) : value } : prev,
		);
	}

	function handleSave(e: React.FormEvent) {
		e.preventDefault();
		if (!editing) return;
		startTransition(async () => {
			try {
				await saveAchievementAction(editing);
				showToast('Achievement saved and published.', 'success');
				if (editing.id) {
					syncItems(
						items.map((item) =>
							item.id === editing.id ? ({ ...item, ...editing } as Achievement) : item,
						),
					);
				} else {
					syncItems([
						...items,
						{
							id: `temp-${Date.now()}`,
							title: editing.title || '',
							description: editing.description || '',
							date: editing.date || '',
							url: editing.url || '',
							order: editing.order ?? items.length,
						},
					]);
				}
				setEditing(null);
			} catch {
				showToast('Error saving achievement.', 'error');
			}
		});
	}

	function handleConfirmDelete() {
		if (!deleteTarget) return;
		const targetId = deleteTarget.id;
		startTransition(async () => {
			try {
				await deleteAchievementAction(targetId);
				syncItems(items.filter((i) => i.id !== targetId));
				if (editing?.id === targetId) setEditing(null);
				setDeleteTarget(null);
				showToast('Achievement deleted.', 'success');
			} catch {
				showToast('Failed to delete achievement.', 'error');
			}
		});
	}

	return (
		<div className="space-y-6 font-mono">
			<AdminSectionToolbar
				icon={<Trophy className="w-4 h-4" />}
				title="Awards & Recognition"
				count={items.length}
				actions={
					<button
						type="button"
						onClick={() => setEditing({ ...EMPTY, order: items.length })}
						className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3.5 py-2 text-xs font-semibold text-accent-fg hover:brightness-110 active:scale-[0.98] transition-all"
					>
						<Plus className="w-3.5 h-3.5" />
						<span>New Recognition</span>
					</button>
				}
			/>

			{editing && (
				<form onSubmit={handleSave}>
					<AdminCard className="p-5 sm:p-6 space-y-5 border-accent/40">
						<div className="flex items-center justify-between border-b border-surface0/80 pb-4">
							<div className="flex items-center gap-2">
								<Trophy className="w-4 h-4 text-accent" />
								<h3 className="text-sm font-bold text-text uppercase tracking-wider">
									{editing.id ? 'Edit Achievement' : 'Create New Achievement'}
								</h3>
							</div>
							<button
								type="button"
								onClick={() => setEditing(null)}
								aria-label="Close achievement editor"
								className="p-1.5 rounded-lg text-subtext0 hover:text-text hover:bg-surface0 transition-colors"
							>
								<X className="w-4 h-4" />
							</button>
						</div>

						<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
							<AdminField id="ach-title" label="Title / Award Name *">
								<input
									id="ach-title"
									name="title"
									required
									value={editing.title ?? ''}
									onChange={handleChange}
									placeholder="NASA Space Apps 2025 Global Nominee"
									className="admin-input-modern"
								/>
							</AdminField>

							<AdminField id="ach-date" label="Date / Year">
								<input
									id="ach-date"
									name="date"
									value={editing.date ?? ''}
									onChange={handleChange}
									placeholder="Oct 2025"
									className="admin-input-modern"
								/>
							</AdminField>

							<AdminField id="ach-url" label="Reference / Proof URL">
								<input
									id="ach-url"
									name="url"
									value={editing.url ?? ''}
									onChange={handleChange}
									placeholder="https://spaceappschallenge.org/..."
									className="admin-input-modern"
								/>
							</AdminField>
						</div>

						<AdminField id="ach-desc" label="Description & Context">
							<textarea
								id="ach-desc"
								name="description"
								value={editing.description ?? ''}
								onChange={handleChange}
								rows={3}
								placeholder="Selected among top projects globally..."
								className="admin-input-modern leading-relaxed"
							/>
						</AdminField>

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
								<span>Save Achievement</span>
							</button>
						</div>
					</AdminCard>
				</form>
			)}

			<SortableEntityList
				items={items}
				onReorder={handleReorder}
				emptyText="No achievements recorded yet. Click New Recognition above."
				renderItem={(item) => (
					<SortableRowWrapper key={item.id} id={item.id}>
						{({ attributes, listeners }) => (
							<>
								<div className="flex items-center gap-3 min-w-0 flex-1">
									<DragHandle attributes={attributes} listeners={listeners} />
									<div className="min-w-0 space-y-1">
										<h4 className="text-sm font-bold text-text truncate">{item.title}</h4>
										<p className="text-xs text-subtext0 font-sans line-clamp-1">
											{item.date && <span>{item.date}</span>}
											{item.description && (
												<>
													{item.date && <span className="text-surface2 mx-1.5">•</span>}
													<span>{item.description}</span>
												</>
											)}
										</p>
									</div>
								</div>

								<div className="flex items-center gap-1 shrink-0">
									{item.url && (
										<a
											href={item.url}
											target="_blank"
											rel="noreferrer"
											aria-label="Open proof link"
											className="p-2 rounded-lg text-subtext0 hover:text-accent hover:bg-surface0/40 transition-colors"
										>
											<ExternalLink className="w-3.5 h-3.5" />
										</a>
									)}
									<button
										type="button"
										onClick={() => setEditing(item)}
										aria-label={`Edit ${item.title}`}
										className="p-2 rounded-lg text-subtext0 hover:text-accent hover:bg-accent/10 transition-colors"
									>
										<Pencil className="w-4 h-4" />
									</button>
									<button
										type="button"
										onClick={() => setDeleteTarget(item)}
										aria-label={`Delete ${item.title}`}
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
				title="Delete Achievement"
				itemName={deleteTarget?.title}
				description="This permanently removes this honor from your portfolio and timeline."
				isDeleting={isPending}
				onCancel={() => setDeleteTarget(null)}
				onConfirm={handleConfirmDelete}
			/>
		</div>
	);
}
