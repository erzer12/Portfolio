'use client';

import { Check, CheckCheck, Copy, Inbox, Mail, Search, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState, useTransition } from 'react';
import { deleteContactMessageAction, markContactMessageReadAction } from '@/app/actions';
import type { ContactMessage } from '@/types';
import { AdminCard, AdminSectionToolbar } from './shared/AdminPrimitives';
import { ConfirmDeleteModal } from './shared/ConfirmDeleteModal';
import { useAdminToast } from './shared/ToastProvider';

type Props = {
	messages: ContactMessage[];
};

type MessageFilter = 'all' | 'unread' | 'read';

function formatDate(iso: string) {
	try {
		return new Intl.DateTimeFormat('en-US', {
			month: 'short',
			day: 'numeric',
			year: 'numeric',
			hour: '2-digit',
			minute: '2-digit',
		}).format(new Date(iso));
	} catch {
		return iso;
	}
}

export function MessagesTab({ messages }: Props) {
	const router = useRouter();
	const { showToast } = useAdminToast();
	const [items, setItems] = useState<ContactMessage[]>(messages);
	const [filter, setFilter] = useState<MessageFilter>('all');
	const [searchQuery, setSearchQuery] = useState('');
	const [copiedId, setCopiedId] = useState<string | null>(null);
	const [deleteTarget, setDeleteTarget] = useState<ContactMessage | null>(null);
	const [isPending, startTransition] = useTransition();

	useEffect(() => {
		setItems(messages);
	}, [messages]);

	const unreadCount = items.filter((m) => !m.read).length;

	const filteredMessages = useMemo(() => {
		const q = searchQuery.trim().toLowerCase();
		return items.filter((m) => {
			if (filter === 'unread' && m.read) return false;
			if (filter === 'read' && !m.read) return false;
			if (!q) return true;
			return (
				m.name.toLowerCase().includes(q) ||
				m.email.toLowerCase().includes(q) ||
				m.message.toLowerCase().includes(q)
			);
		});
	}, [items, filter, searchQuery]);

	function handleCopyEmail(email: string, id: string) {
		navigator.clipboard?.writeText(email);
		setCopiedId(id);
		showToast(`Copied ${email} to clipboard.`, 'success');
		setTimeout(() => setCopiedId(null), 2000);
	}

	function handleToggleRead(id: string, currentRead: boolean) {
		const nextRead = !currentRead;
		startTransition(async () => {
			try {
				await markContactMessageReadAction(id, nextRead);
				setItems((prev) => prev.map((m) => (m.id === id ? { ...m, read: nextRead } : m)));
				showToast(nextRead ? 'Message marked as read.' : 'Message marked as unread.', 'success');
				router.refresh();
			} catch {
				showToast('Failed to update message status.', 'error');
			}
		});
	}

	function handleConfirmDelete() {
		if (!deleteTarget) return;
		const targetId = deleteTarget.id;
		startTransition(async () => {
			try {
				await deleteContactMessageAction(targetId);
				setItems((prev) => prev.filter((m) => m.id !== targetId));
				setDeleteTarget(null);
				showToast('Message permanently deleted.', 'success');
				router.refresh();
			} catch {
				showToast('Failed to delete message.', 'error');
			}
		});
	}

	return (
		<div className="space-y-6 font-mono">
			<AdminSectionToolbar
				icon={<Inbox className="w-4 h-4" />}
				title="Contact Form Inbox"
				count={items.length}
				liveHref="/contact"
				liveLabel="View /contact"
				searchValue={searchQuery}
				onSearchChange={setSearchQuery}
				searchPlaceholder="Search by sender, email, or message..."
				actions={
					unreadCount > 0 ? (
						<span className="inline-flex items-center gap-1.5 rounded-lg border border-accent/40 bg-accent/10 px-3 py-1.5 text-xs font-semibold text-accent">
							{unreadCount} unread
						</span>
					) : null
				}
			/>

			{/* Filter Switcher */}
			<div className="flex flex-wrap items-center justify-between gap-3">
				<div className="flex items-center gap-1.5 rounded-lg border border-surface0 bg-mantle p-1 text-xs">
					{(
						[
							{ id: 'all', label: `All (${items.length})` },
							{ id: 'unread', label: `Unread (${unreadCount})` },
							{ id: 'read', label: `Read (${items.length - unreadCount})` },
						] as const
					).map((tab) => (
						<button
							key={tab.id}
							type="button"
							onClick={() => setFilter(tab.id)}
							className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
								filter === tab.id
									? 'bg-base text-accent shadow-sm'
									: 'text-subtext0 hover:text-text'
							}`}
						>
							{tab.label}
						</button>
					))}
				</div>

				{searchQuery.trim() && (
					<span className="inline-flex items-center gap-1 text-[11px] text-subtext0">
						<Search className="w-3 h-3" />
						<span>{filteredMessages.length} matches</span>
					</span>
				)}
			</div>

			{/* Message Cards */}
			<div className="space-y-3">
				{filteredMessages.map((msg) => (
					<AdminCard
						key={msg.id}
						className={`p-5 transition-colors ${
							msg.read ? 'hover:border-surface1' : 'border-accent/40 bg-accent/[0.03]'
						}`}
					>
						<div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-surface0/80 pb-4">
							<div className="flex items-start gap-3 min-w-0">
								<span
									className={`mt-1.5 h-2 w-2 rounded-full shrink-0 ${
										msg.read ? 'bg-surface1' : 'bg-accent'
									}`}
								/>
								<div className="min-w-0 space-y-1">
									<div className="flex flex-wrap items-center gap-2">
										<h4 className="text-sm font-bold text-text">{msg.name}</h4>
										{!msg.read && (
											<span className="rounded-full bg-accent/15 border border-accent/30 px-2 py-0.5 text-[10px] font-semibold text-accent">
												New
											</span>
										)}
									</div>
									<div className="flex items-center gap-2 text-xs text-subtext0">
										<span className="truncate">{msg.email}</span>
										<button
											type="button"
											onClick={() => handleCopyEmail(msg.email, msg.id)}
											aria-label={`Copy email ${msg.email}`}
											className="text-overlay0 hover:text-accent transition-colors shrink-0"
										>
											{copiedId === msg.id ? (
												<Check className="w-3.5 h-3.5 text-green" />
											) : (
												<Copy className="w-3.5 h-3.5" />
											)}
										</button>
									</div>
								</div>
							</div>

							<div className="flex flex-wrap items-center gap-2 self-end sm:self-center shrink-0">
								<span className="text-[11px] text-subtext0 mr-1">{formatDate(msg.created_at)}</span>

								<a
									href={`mailto:${msg.email}?subject=Re: Portfolio Inquiry from ${encodeURIComponent(msg.name)}`}
									className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-surface0 bg-mantle text-xs font-medium text-text hover:text-accent hover:border-accent/50 transition-colors"
								>
									<Mail className="w-3.5 h-3.5 text-accent" />
									<span>Reply</span>
								</a>

								<button
									type="button"
									disabled={isPending}
									onClick={() => handleToggleRead(msg.id, msg.read)}
									className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-surface0 bg-mantle text-xs font-medium text-text hover:text-accent hover:border-accent/50 transition-colors disabled:opacity-50"
								>
									<CheckCheck className="w-3.5 h-3.5" />
									<span>{msg.read ? 'Mark Unread' : 'Mark Read'}</span>
								</button>

								<button
									type="button"
									disabled={isPending}
									onClick={() => setDeleteTarget(msg)}
									aria-label={`Delete message from ${msg.name}`}
									className="p-2 rounded-lg text-subtext0 hover:text-red hover:bg-red/10 transition-colors disabled:opacity-50"
								>
									<Trash2 className="w-4 h-4" />
								</button>
							</div>
						</div>

						<div className="pt-4 font-sans text-xs sm:text-sm text-text leading-relaxed whitespace-pre-wrap">
							{msg.message}
						</div>
					</AdminCard>
				))}

				{filteredMessages.length === 0 && (
					<AdminCard className="p-10 text-center text-xs text-subtext0 space-y-2 border-dashed">
						<p className="font-semibold text-text">
							{searchQuery.trim()
								? 'No messages match your search query.'
								: filter === 'all'
									? 'No contact form messages received yet.'
									: `No ${filter} messages in inbox.`}
						</p>
						<p className="text-[11px] text-subtext0 max-w-md mx-auto leading-relaxed">
							Visitor inquiries submitted from /contact are stored here and forwarded to your email.
						</p>
					</AdminCard>
				)}
			</div>

			<ConfirmDeleteModal
				open={Boolean(deleteTarget)}
				title="Delete Message"
				itemName={deleteTarget ? `${deleteTarget.name} (${deleteTarget.email})` : undefined}
				description="This permanently removes this visitor inquiry from your inbox."
				isDeleting={isPending}
				onCancel={() => setDeleteTarget(null)}
				onConfirm={handleConfirmDelete}
			/>
		</div>
	);
}
