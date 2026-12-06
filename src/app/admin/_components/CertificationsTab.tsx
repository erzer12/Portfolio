'use client';

import { Award, ExternalLink, Loader2, Pencil, Plus, Save, Trash2, X } from 'lucide-react';
import type React from 'react';
import { useEffect, useState, useTransition } from 'react';
import {
	deleteCertificationAction,
	saveCertificationAction,
	updateCertificationsOrderAction,
} from '@/app/actions';
import type { Certification } from '@/types';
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
	certifications: Certification[];
	onItemsChange?: (items: Certification[]) => void;
};

const EMPTY: Partial<Certification> = {
	name: '',
	issuer: '',
	date: '',
	link: '',
};

export function CertificationsTab({ certifications, onItemsChange }: Props) {
	const { showToast } = useAdminToast();
	const [items, setItems] = useState(certifications);
	const [editing, setEditing] = useState<Partial<Certification> | null>(null);
	const [deleteTarget, setDeleteTarget] = useState<Certification | null>(null);
	const [isPending, startTransition] = useTransition();

	useEffect(() => {
		setItems(certifications);
	}, [certifications]);

	function syncItems(next: Certification[]) {
		setItems(next);
		onItemsChange?.(next);
	}

	function handleReorder(newItems: Certification[]) {
		syncItems(newItems);
		startTransition(async () => {
			try {
				await updateCertificationsOrderAction(
					newItems.map((item, index) => ({ id: item.id, order: index })),
				);
				showToast('Certifications order saved.', 'success');
			} catch {
				showToast('Failed to update certifications order.', 'error');
			}
		});
	}

	function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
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
				await saveCertificationAction(editing);
				showToast('Certification saved and published.', 'success');
				if (editing.id) {
					syncItems(
						items.map((item) =>
							item.id === editing.id ? ({ ...item, ...editing } as Certification) : item,
						),
					);
				} else {
					syncItems([
						...items,
						{
							id: `temp-${Date.now()}`,
							name: editing.name || '',
							issuer: editing.issuer || '',
							date: editing.date || '',
							link: editing.link || '',
							credly_id: editing.credly_id || '',
							order: editing.order ?? items.length,
						},
					]);
				}
				setEditing(null);
			} catch {
				showToast('Error saving certification.', 'error');
			}
		});
	}

	function handleConfirmDelete() {
		if (!deleteTarget) return;
		const targetId = deleteTarget.id;
		startTransition(async () => {
			try {
				await deleteCertificationAction(targetId);
				syncItems(items.filter((i) => i.id !== targetId));
				if (editing?.id === targetId) setEditing(null);
				setDeleteTarget(null);
				showToast('Certification deleted.', 'success');
			} catch {
				showToast('Failed to delete certification.', 'error');
			}
		});
	}

	return (
		<div className="space-y-6 font-mono">
			<AdminSectionToolbar
				icon={<Award className="w-4 h-4" />}
				title="Licenses & Certifications"
				count={items.length}
				actions={
					<button
						type="button"
						onClick={() => setEditing({ ...EMPTY, order: items.length })}
						className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3.5 py-2 text-xs font-semibold text-accent-fg hover:brightness-110 active:scale-[0.98] transition-all"
					>
						<Plus className="w-3.5 h-3.5" />
						<span>New Certificate</span>
					</button>
				}
			/>

			{editing && (
				<form onSubmit={handleSave}>
					<AdminCard className="p-5 sm:p-6 space-y-5 border-accent/40">
						<div className="flex items-center justify-between border-b border-surface0/80 pb-4">
							<div className="flex items-center gap-2">
								<Award className="w-4 h-4 text-accent" />
								<h3 className="text-sm font-bold text-text uppercase tracking-wider">
									{editing.id ? 'Edit Certificate' : 'Create New Certificate'}
								</h3>
							</div>
							<button
								type="button"
								onClick={() => setEditing(null)}
								aria-label="Close certification editor"
								className="p-1.5 rounded-lg text-subtext0 hover:text-text hover:bg-surface0 transition-colors"
							>
								<X className="w-4 h-4" />
							</button>
						</div>

						<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
							<AdminField id="cert-name" label="Certificate Name *">
								<input
									id="cert-name"
									name="name"
									required
									value={editing.name ?? ''}
									onChange={handleChange}
									placeholder="Deep Learning Specialization"
									className="admin-input-modern"
								/>
							</AdminField>

							<AdminField id="cert-issuer" label="Issuing Organization *">
								<input
									id="cert-issuer"
									name="issuer"
									required
									value={editing.issuer ?? ''}
									onChange={handleChange}
									placeholder="DeepLearning.AI / Coursera"
									className="admin-input-modern"
								/>
							</AdminField>

							<AdminField id="cert-date" label="Issue Date">
								<input
									id="cert-date"
									name="date"
									value={editing.date ?? ''}
									onChange={handleChange}
									placeholder="Dec 2024"
									className="admin-input-modern"
								/>
							</AdminField>

							<AdminField id="cert-link" label="Verification / Badge Link">
								<input
									id="cert-link"
									name="link"
									value={editing.link ?? ''}
									onChange={handleChange}
									placeholder="https://coursera.org/verify/..."
									className="admin-input-modern"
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
								<span>Save Certificate</span>
							</button>
						</div>
					</AdminCard>
				</form>
			)}

			<SortableEntityList
				items={items}
				onReorder={handleReorder}
				emptyText="No certifications found. Click New Certificate above."
				renderItem={(cert) => (
					<SortableRowWrapper key={cert.id} id={cert.id}>
						{({ attributes, listeners }) => (
							<>
								<div className="flex items-center gap-3 min-w-0 flex-1">
									<DragHandle attributes={attributes} listeners={listeners} />
									<div className="min-w-0 space-y-1">
										<h4 className="text-sm font-bold text-text truncate">{cert.name}</h4>
										<p className="text-xs text-subtext0 font-sans">
											<span className="font-semibold text-subtext1">{cert.issuer}</span>
											{cert.date && (
												<>
													<span className="text-surface2 mx-1.5">•</span>
													<span>{cert.date}</span>
												</>
											)}
										</p>
									</div>
								</div>

								<div className="flex items-center gap-1 shrink-0">
									{cert.link && (
										<a
											href={cert.link}
											target="_blank"
											rel="noreferrer"
											aria-label="Verify credential"
											className="p-2 rounded-lg text-subtext0 hover:text-accent hover:bg-surface0/40 transition-colors"
										>
											<ExternalLink className="w-3.5 h-3.5" />
										</a>
									)}
									<button
										type="button"
										onClick={() => setEditing(cert)}
										aria-label={`Edit ${cert.name}`}
										className="p-2 rounded-lg text-subtext0 hover:text-accent hover:bg-accent/10 transition-colors"
									>
										<Pencil className="w-4 h-4" />
									</button>
									<button
										type="button"
										onClick={() => setDeleteTarget(cert)}
										aria-label={`Delete ${cert.name}`}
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
				title="Delete Certificate"
				itemName={deleteTarget?.name}
				description="This permanently removes this certification from your portfolio."
				isDeleting={isPending}
				onCancel={() => setDeleteTarget(null)}
				onConfirm={handleConfirmDelete}
			/>
		</div>
	);
}
