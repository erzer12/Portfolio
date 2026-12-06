'use client';

import { GraduationCap, Loader2, Pencil, Plus, Save, Trash2, X } from 'lucide-react';
import type React from 'react';
import { useEffect, useState, useTransition } from 'react';
import {
	deleteEducationAction,
	saveEducationAction,
	updateEducationOrderAction,
} from '@/app/actions';
import type { Education } from '@/types';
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
	education: Education[];
	onItemsChange?: (items: Education[]) => void;
};

const EMPTY: Partial<Education> = {
	school: '',
	degree: '',
	year: '',
	description: '',
};

export function EducationTab({ education, onItemsChange }: Props) {
	const { showToast } = useAdminToast();
	const [items, setItems] = useState(education);
	const [editing, setEditing] = useState<Partial<Education> | null>(null);
	const [deleteTarget, setDeleteTarget] = useState<Education | null>(null);
	const [isPending, startTransition] = useTransition();

	useEffect(() => {
		setItems(education);
	}, [education]);

	function syncItems(next: Education[]) {
		setItems(next);
		onItemsChange?.(next);
	}

	function handleReorder(newItems: Education[]) {
		syncItems(newItems);
		startTransition(async () => {
			try {
				await updateEducationOrderAction(
					newItems.map((item, index) => ({ id: item.id, order: index })),
				);
				showToast('Education order saved.', 'success');
			} catch {
				showToast('Failed to update education order.', 'error');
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
				await saveEducationAction(editing);
				showToast('Education saved and published.', 'success');
				if (editing.id) {
					syncItems(
						items.map((item) =>
							item.id === editing.id ? ({ ...item, ...editing } as Education) : item,
						),
					);
				} else {
					syncItems([
						...items,
						{
							id: `temp-${Date.now()}`,
							school: editing.school || '',
							degree: editing.degree || '',
							year: editing.year || '',
							description: editing.description || '',
							order: editing.order ?? items.length,
						},
					]);
				}
				setEditing(null);
			} catch {
				showToast('Error saving education entry.', 'error');
			}
		});
	}

	function handleConfirmDelete() {
		if (!deleteTarget) return;
		const targetId = deleteTarget.id;
		startTransition(async () => {
			try {
				await deleteEducationAction(targetId);
				syncItems(items.filter((i) => i.id !== targetId));
				if (editing?.id === targetId) setEditing(null);
				setDeleteTarget(null);
				showToast('Education entry deleted.', 'success');
			} catch {
				showToast('Failed to delete education entry.', 'error');
			}
		});
	}

	return (
		<div className="space-y-6 font-mono">
			<AdminSectionToolbar
				icon={<GraduationCap className="w-4 h-4" />}
				title="Academic History"
				count={items.length}
				actions={
					<button
						type="button"
						onClick={() => setEditing({ ...EMPTY, order: items.length })}
						className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3.5 py-2 text-xs font-semibold text-accent-fg hover:brightness-110 active:scale-[0.98] transition-all"
					>
						<Plus className="w-3.5 h-3.5" />
						<span>New Education</span>
					</button>
				}
			/>

			{editing && (
				<form onSubmit={handleSave}>
					<AdminCard className="p-5 sm:p-6 space-y-5 border-accent/40">
						<div className="flex items-center justify-between border-b border-surface0/80 pb-4">
							<div className="flex items-center gap-2">
								<GraduationCap className="w-4 h-4 text-accent" />
								<h3 className="text-sm font-bold text-text uppercase tracking-wider">
									{editing.id ? 'Edit Academic Entry' : 'Create Academic Entry'}
								</h3>
							</div>
							<button
								type="button"
								onClick={() => setEditing(null)}
								aria-label="Close education editor"
								className="p-1.5 rounded-lg text-subtext0 hover:text-text hover:bg-surface0 transition-colors"
							>
								<X className="w-4 h-4" />
							</button>
						</div>

						<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
							<AdminField id="edu-school" label="Institution / University *">
								<input
									id="edu-school"
									name="school"
									required
									value={editing.school ?? ''}
									onChange={handleChange}
									placeholder="College of Engineering Kottarakkara"
									className="admin-input-modern"
								/>
							</AdminField>

							<AdminField id="edu-degree" label="Degree / Program *">
								<input
									id="edu-degree"
									name="degree"
									required
									value={editing.degree ?? ''}
									onChange={handleChange}
									placeholder="B.Tech in Computer Science and Engineering"
									className="admin-input-modern"
								/>
							</AdminField>

							<AdminField id="edu-year" label="Academic Timeline / Year *">
								<input
									id="edu-year"
									name="year"
									required
									value={editing.year ?? ''}
									onChange={handleChange}
									placeholder="2022 – 2026"
									className="admin-input-modern"
								/>
							</AdminField>
						</div>

						<AdminField id="edu-desc" label="Highlights & Relevant Coursework">
							<textarea
								id="edu-desc"
								name="description"
								value={editing.description ?? ''}
								onChange={handleChange}
								rows={3}
								placeholder="Specializing in Artificial Intelligence and Machine Learning..."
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
								<span>Save Education</span>
							</button>
						</div>
					</AdminCard>
				</form>
			)}

			<SortableEntityList
				items={items}
				onReorder={handleReorder}
				emptyText="No education entries yet. Click New Education above."
				renderItem={(edu) => (
					<SortableRowWrapper key={edu.id} id={edu.id}>
						{({ attributes, listeners }) => (
							<>
								<div className="flex items-center gap-3 min-w-0 flex-1">
									<DragHandle attributes={attributes} listeners={listeners} />
									<div className="min-w-0 space-y-1">
										<h4 className="text-sm font-bold text-text truncate">{edu.school}</h4>
										<p className="text-xs text-subtext0 font-sans">
											<span className="font-semibold text-subtext1">{edu.degree}</span>
											<span className="text-surface2 mx-1.5">•</span>
											<span>{edu.year}</span>
										</p>
										{edu.description && (
											<p className="text-[11px] text-subtext0/70 font-sans line-clamp-1">
												{edu.description}
											</p>
										)}
									</div>
								</div>

								<div className="flex items-center gap-1 shrink-0">
									<button
										type="button"
										onClick={() => setEditing(edu)}
										aria-label={`Edit ${edu.school}`}
										className="p-2 rounded-lg text-subtext0 hover:text-accent hover:bg-accent/10 transition-colors"
									>
										<Pencil className="w-4 h-4" />
									</button>
									<button
										type="button"
										onClick={() => setDeleteTarget(edu)}
										aria-label={`Delete ${edu.school}`}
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
				title="Delete Education Entry"
				itemName={deleteTarget ? `${deleteTarget.degree} — ${deleteTarget.school}` : undefined}
				description="This permanently removes this academic record from your portfolio and timeline."
				isDeleting={isPending}
				onCancel={() => setDeleteTarget(null)}
				onConfirm={handleConfirmDelete}
			/>
		</div>
	);
}
