'use client';

import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { createContext, useCallback, useContext, useState } from 'react';

type ToastKind = 'success' | 'error';

type ToastItem = {
	id: number;
	text: string;
	type: ToastKind;
};

type ToastContextValue = {
	showToast: (text: string, type?: ToastKind) => void;
};

const ToastContext = createContext<ToastContextValue>({
	showToast: () => {},
});

/**
 * Provides non-blocking floating toast notifications for Admin CMS save/delete operations.
 */
export function AdminToastProvider({ children }: { children: React.ReactNode }) {
	const [toasts, setToasts] = useState<ToastItem[]>([]);

	const dismiss = useCallback((id: number) => {
		setToasts((prev) => prev.filter((item) => item.id !== id));
	}, []);

	const showToast = useCallback((text: string, type: ToastKind = 'success') => {
		const id = Date.now() + Math.floor(Math.random() * 1000);
		setToasts((prev) => [...prev.slice(-2), { id, text, type }]);
		setTimeout(() => {
			setToasts((prev) => prev.filter((item) => item.id !== id));
		}, 3800);
	}, []);

	return (
		<ToastContext.Provider value={{ showToast }}>
			{children}
			{toasts.length > 0 && (
				<div
					aria-live="polite"
					className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full px-4 sm:px-0 pointer-events-none"
				>
					{toasts.map((toast) => (
						<div
							key={toast.id}
							role="status"
							className={`pointer-events-auto flex items-center justify-between gap-3 rounded-xl border bg-base px-4 py-3 text-xs font-mono shadow-2xl ${
								toast.type === 'success' ? 'border-green/40 text-green' : 'border-red/40 text-red'
							}`}
						>
							<div className="flex items-center gap-2 min-w-0">
								{toast.type === 'success' ? (
									<CheckCircle2 className="w-4 h-4 shrink-0" />
								) : (
									<AlertCircle className="w-4 h-4 shrink-0" />
								)}
								<span className="text-text font-sans leading-snug">{toast.text}</span>
							</div>
							<button
								type="button"
								onClick={() => dismiss(toast.id)}
								className="text-subtext0 hover:text-text cursor-pointer shrink-0 p-0.5"
								aria-label="Dismiss notification"
							>
								<X className="w-3.5 h-3.5" />
							</button>
						</div>
					))}
				</div>
			)}
		</ToastContext.Provider>
	);
}

export function useAdminToast() {
	return useContext(ToastContext);
}
