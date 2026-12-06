'use client';

import {
	ChevronDown,
	ChevronUp,
	Code2,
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
import { deleteSkillAction, saveSkillAction, updateSkillsOrderAction } from '@/app/actions';
import type { Skill } from '@/types';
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
	skills: Skill[];
	onItemsChange?: (items: Skill[]) => void;
};

const EMPTY: Partial<Skill> = {
	category: '',
	skills: [],
};

export function SkillsTab({ skills, onItemsChange }: Props) {
	const router = useRouter();
	const { showToast } = useAdminToast();
	const [items, setItems] = useState(skills);
	const [editing, setEditing] = useState<Partial<Skill> | null>(null);
	const [deleteTarget, setDeleteTarget] = useState<Skill | null>(null);
	const [newSkillInput, setNewSkillInput] = useState('');
	const [isPending, startTransition] = useTransition();

	useEffect(() => {
		setItems(skills);
	}, [skills]);

	function syncItems(next: Skill[]) {
		setItems(next);
		onItemsChange?.(next);
	}

	function handleReorder(newItems: Skill[]) {
		syncItems(newItems);
		startTransition(async () => {
			try {
				await updateSkillsOrderAction(
					newItems.map((item, index) => ({ id: item.id, order: index })),
				);
				showToast('Skill category order saved.', 'success');
				router.refresh();
			} catch {
				showToast('Failed to update skill category order.', 'error');
			}
		});
	}

	function handleMove(index: number, direction: 'up' | 'down') {
		const targetIndex = direction === 'up' ? index - 1 : index + 1;
		if (targetIndex < 0 || targetIndex >= items.length) return;
		const next = [...items];
		const [moved] = next.splice(index, 1);
		next.splice(targetIndex, 0, moved);
		handleReorder(next);
	}

	function handleAddSkill() {
		const trimmed = newSkillInput.trim();
		if (!trimmed || !editing) return;
		const current = editing.skills || [];
		if (!current.includes(trimmed)) {
			setEditing({ ...editing, skills: [...current, trimmed] });
		}
		setNewSkillInput('');
	}

	function handleRemoveSkill(skillToRemove: string) {
		if (!editing) return;
		setEditing({
			...editing,
			skills: (editing.skills || []).filter((s) => s !== skillToRemove),
		});
	}

	function handleSave(e: React.FormEvent) {
		e.preventDefault();
		if (!editing) return;
		startTransition(async () => {
			try {
				await saveSkillAction(editing);
				showToast('Skills category saved and published.', 'success');
				if (editing.id) {
					syncItems(
						items.map((item) =>
							item.id === editing.id ? ({ ...item, ...editing } as Skill) : item,
						),
					);
				}
				setEditing(null);
				router.refresh();
			} catch {
				showToast('Error saving skills category.', 'error');
			}
		});
	}

	function handleConfirmDelete() {
		if (!deleteTarget) return;
		const targetId = deleteTarget.id;
		startTransition(async () => {
			try {
				await deleteSkillAction(targetId);
				syncItems(items.filter((i) => i.id !== targetId));
				if (editing?.id === targetId) setEditing(null);
				setDeleteTarget(null);
				showToast('Category deleted.', 'success');
				router.refresh();
			} catch {
				showToast('Failed to delete category.', 'error');
			}
		});
	}

	return (
		<div className="space-y-6 font-mono">
			<AdminSectionToolbar
				icon={<Code2 className="w-4 h-4" />}
				title="Technical Skill Categories"
				count={items.length}
				actions={
					<button
						type="button"
						onClick={() => {
							setEditing({ ...EMPTY, order: items.length });
							setNewSkillInput('');
						}}
						className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3.5 py-2 text-xs font-semibold text-accent-fg hover:brightness-110 active:scale-[0.98] transition-all"
					>
						<Plus className="w-3.5 h-3.5" />
						<span>New Category</span>
					</button>
				}
			/>

			{editing && (
				<form onSubmit={handleSave}>
					<AdminCard className="p-5 sm:p-6 space-y-5 border-accent/40">
						<div className="flex items-center justify-between border-b border-surface0/80 pb-4">
							<div className="flex items-center gap-2">
								<Code2 className="w-4 h-4 text-accent" />
								<h3 className="text-sm font-bold text-text uppercase tracking-wider">
									{editing.id ? 'Edit Skill Category' : 'Create Skill Category'}
								</h3>
							</div>
							<button
								type="button"
								onClick={() => setEditing(null)}
								aria-label="Close skill category editor"
								className="p-1.5 rounded-lg text-subtext0 hover:text-text hover:bg-surface0 transition-colors"
							>
								<X className="w-4 h-4" />
							</button>
						</div>

						<AdminField id="skill-category" label="Category Title *">
							<input
								id="skill-category"
								name="category"
								required
								value={editing.category ?? ''}
								onChange={(e) => setEditing({ ...editing, category: e.target.value })}
								placeholder="e.g. Languages & Frameworks, AI & Machine Learning, DevOps"
								className="admin-input-modern"
							/>
						</AdminField>

						<AdminField
							id="new-skill-input"
							label="Skills in this category"
							hint="Type a skill and press Enter to add."
						>
							<div className="flex flex-wrap items-center gap-2 p-3 rounded-xl border border-surface0 bg-mantle">
								{(editing.skills || []).map((skill) => (
									<span
										key={skill}
										className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-base border border-surface1 text-xs font-mono text-text"
									>
										<span>{skill}</span>
										<button
											type="button"
											onClick={() => handleRemoveSkill(skill)}
											aria-label={`Remove ${skill}`}
											className="text-subtext0 hover:text-red transition-colors"
										>
											<X className="w-3 h-3" />
										</button>
									</span>
								))}

								<div className="flex items-center gap-2 flex-1 min-w-[160px]">
									<input
										id="new-skill-input"
										value={newSkillInput}
										onChange={(e) => setNewSkillInput(e.target.value)}
										onKeyDown={(e) => {
											if (e.key === 'Enter') {
												e.preventDefault();
												handleAddSkill();
											}
										}}
										placeholder="Add skill..."
										className="bg-transparent text-xs text-text placeholder:text-overlay0 outline-none w-full font-mono"
									/>
									<button
										type="button"
										onClick={handleAddSkill}
										className="text-[11px] uppercase font-bold text-accent hover:underline shrink-0"
									>
										Add
									</button>
								</div>
							</div>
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
								<span>Save Category</span>
							</button>
						</div>
					</AdminCard>
				</form>
			)}

			<SortableEntityList
				items={items}
				onReorder={handleReorder}
				emptyText="No skill categories configured yet. Click New Category above."
				renderItem={(s, idx) => (
					<SortableRowWrapper key={s.id} id={s.id}>
						{({ attributes, listeners }) => (
							<>
								<div className="flex items-start gap-3 min-w-0 flex-1">
									<div className="pt-0.5 shrink-0 flex items-center gap-1.5">
										<DragHandle attributes={attributes} listeners={listeners} />
										<span className="text-[10px] font-bold text-subtext0 w-5 text-center">
											#{idx + 1}
										</span>
									</div>
									<div className="min-w-0 space-y-2">
										<h4 className="text-sm font-bold text-text">{s.category}</h4>
										<div className="flex flex-wrap gap-1.5">
											{s.skills.map((skill) => (
												<span
													key={skill}
													className="rounded-md bg-mantle border border-surface0 px-2 py-0.5 text-[11px] text-subtext1"
												>
													{skill}
												</span>
											))}
										</div>
									</div>
								</div>

								<div className="flex items-center gap-1 shrink-0">
									<button
										type="button"
										onClick={() => handleMove(idx, 'up')}
										disabled={idx === 0 || isPending}
										aria-label={`Move ${s.category} up`}
										className="cursor-pointer p-1.5 rounded-lg text-subtext0 hover:text-text hover:bg-surface0/40 disabled:opacity-30 transition-colors"
									>
										<ChevronUp className="w-4 h-4" />
									</button>
									<button
										type="button"
										onClick={() => handleMove(idx, 'down')}
										disabled={idx === items.length - 1 || isPending}
										aria-label={`Move ${s.category} down`}
										className="cursor-pointer p-1.5 rounded-lg text-subtext0 hover:text-text hover:bg-surface0/40 disabled:opacity-30 transition-colors"
									>
										<ChevronDown className="w-4 h-4" />
									</button>
									<button
										type="button"
										onClick={() => {
											setEditing(s);
											setNewSkillInput('');
										}}
										aria-label={`Edit ${s.category}`}
										className="cursor-pointer p-2 rounded-lg text-subtext0 hover:text-accent hover:bg-accent/10 transition-colors"
									>
										<Pencil className="w-4 h-4" />
									</button>
									<button
										type="button"
										onClick={() => setDeleteTarget(s)}
										aria-label={`Delete ${s.category}`}
										className="cursor-pointer p-2 rounded-lg text-subtext0 hover:text-red hover:bg-red/10 transition-colors"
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
				title="Delete Skill Category"
				itemName={deleteTarget?.category}
				description="This permanently removes this skill category from your homepage skills section."
				isDeleting={isPending}
				onCancel={() => setDeleteTarget(null)}
				onConfirm={handleConfirmDelete}
			/>
		</div>
	);
}
