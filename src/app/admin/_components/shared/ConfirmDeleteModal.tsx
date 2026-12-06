'use client';

import { AlertTriangle, X } from 'lucide-react';

type ConfirmDeleteModalProps = {
	open: boolean;
	title?: string;
	itemName?: string;
	description?: string;
	isDeleting?: boolean;
	onCancel: () => void;
	onConfirm: () => void;
};

/**
 * In-app themed confirmation dialog preventing accidental one-click deletions in Admin tabs.
 */
export function ConfirmDeleteModal({
	open,
	title = 'Confirm Deletion',
	itemName,
	description = 'This action permanently removes this record from Supabase and updates the live site.',
	isDeleting = false,
	onCancel,
	onConfirm,
}: ConfirmDeleteModalProps) {
	if (!open) return null;

	return (
		<div
			role="dialog"
			aria-modal="true"
			aria-label={title}
			className="fixed inset-0 z-50 flex items-center justify-center bg-crust/80 backdrop-blur-sm p-4"
		>
			<button
				type="button"
				aria-label="Close confirmation dialog"
				onClick={onCancel}
				className="fixed inset-0 cursor-default"
			/>
			<div className="relative z-10 w-full max-w-md rounded-xl border border-surface0 bg-base p-6 shadow-2xl space-y-4 font-mono">
				<div className="flex items-start justify-between gap-3">
					<div className="flex items-center gap-2.5 text-red">
						<div className="w-9 h-9 rounded-lg bg-red/10 border border-red/30 flex items-center justify-center shrink-0">
							<AlertTriangle className="w-4 h-4" />
						</div>
						<h3 className="text-sm font-bold text-text">{title}</h3>
					</div>
					<button
						type="button"
						onClick={onCancel}
						className="p-1 rounded-md text-subtext0 hover:text-text hover:bg-surface0 cursor-pointer"
						aria-label="Close"
					>
						<X className="w-4 h-4" />
					</button>
				</div>

				<div className="space-y-1.5 text-xs font-sans text-subtext0 leading-relaxed">
					{itemName && (
						<p className="font-mono text-text font-semibold bg-mantle border border-surface0 rounded-lg px-3 py-2 truncate">
							{itemName}
						</p>
					)}
					<p>{description}</p>
				</div>

				<div className="flex items-center justify-end gap-2.5 pt-2 border-t border-surface0">
					<button
						type="button"
						onClick={onCancel}
						disabled={isDeleting}
						className="cursor-pointer px-4 py-2 rounded-lg border border-surface0 hover:border-surface1 text-xs font-semibold text-subtext0 hover:text-text transition-colors"
					>
						Cancel
					</button>
					<button
						type="button"
						onClick={onConfirm}
						disabled={isDeleting}
						className="cursor-pointer px-4 py-2 rounded-lg bg-red text-accent-fg text-xs font-bold hover:brightness-110 transition-all disabled:opacity-50"
					>
						{isDeleting ? 'Deleting...' : 'Delete Permanently'}
					</button>
				</div>
			</div>
		</div>
	);
}
