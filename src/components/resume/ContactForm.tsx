'use client';

import { AlertCircle, CheckCircle2, Mail, Send } from 'lucide-react';
import type React from 'react';
import { useEffect, useRef, useState, useTransition } from 'react';
import { sendContactEmailAction } from '@/app/actions';
import { DEFAULT_PROFILE } from '@/lib/defaults';

declare global {
	interface Window {
		turnstile?: {
			render: (
				container: HTMLElement,
				options: {
					sitekey: string;
					theme?: 'light' | 'dark' | 'auto';
					callback?: (token: string) => void;
					'expired-callback'?: () => void;
					'error-callback'?: () => void;
				},
			) => string;
			reset: (widgetId?: string) => void;
			remove: (widgetId?: string) => void;
		};
	}
}

const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() || '';

type Props = {
	recipientEmail?: string;
};

export function ContactForm({ recipientEmail = DEFAULT_PROFILE.email }: Props) {
	const [name, setName] = useState('');
	const [email, setEmail] = useState('');
	const [message, setMessage] = useState('');
	const [website, setWebsite] = useState(''); // Honeypot
	const [turnstileToken, setTurnstileToken] = useState('');
	const mountedAtRef = useRef<number>(Date.now());
	const turnstileContainerRef = useRef<HTMLDivElement>(null);
	const turnstileWidgetIdRef = useRef<string | null>(null);
	const [fieldErrors, setFieldErrors] = useState<{
		name?: string;
		email?: string;
		message?: string;
	}>({});
	const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(
		null,
	);
	const [isPending, startTransition] = useTransition();

	useEffect(() => {
		mountedAtRef.current = Date.now();
		if (!TURNSTILE_SITE_KEY || !turnstileContainerRef.current) return;

		let cancelled = false;
		const mountWidget = () => {
			if (cancelled || !turnstileContainerRef.current || !window.turnstile) return;
			if (turnstileWidgetIdRef.current) {
				window.turnstile.remove(turnstileWidgetIdRef.current);
			}
			turnstileWidgetIdRef.current = window.turnstile.render(turnstileContainerRef.current, {
				sitekey: TURNSTILE_SITE_KEY,
				theme: 'auto',
				callback: (token: string) => setTurnstileToken(token),
				'expired-callback': () => setTurnstileToken(''),
				'error-callback': () => setTurnstileToken(''),
			});
		};

		if (window.turnstile) {
			mountWidget();
		} else {
			const existing = document.querySelector<HTMLScriptElement>(
				'script[data-turnstile-script="true"]',
			);
			const script = existing || document.createElement('script');
			if (!existing) {
				script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
				script.async = true;
				script.defer = true;
				script.dataset.turnstileScript = 'true';
				document.head.appendChild(script);
			}
			script.addEventListener('load', mountWidget);
			return () => {
				cancelled = true;
				script.removeEventListener('load', mountWidget);
				if (turnstileWidgetIdRef.current && window.turnstile) {
					window.turnstile.remove(turnstileWidgetIdRef.current);
				}
			};
		}

		return () => {
			cancelled = true;
			if (turnstileWidgetIdRef.current && window.turnstile) {
				window.turnstile.remove(turnstileWidgetIdRef.current);
			}
		};
	}, []);

	const validate = () => {
		const errors: { name?: string; email?: string; message?: string } = {};
		if (!name.trim()) errors.name = 'Please provide your name.';
		if (!email.trim()) {
			errors.email = 'Please provide your email address.';
		} else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
			errors.email = 'Please provide a valid email format (e.g., name@domain.com).';
		}
		if (!message.trim()) {
			errors.message = 'Please enter a message.';
		} else if (message.trim().length < 5) {
			errors.message = 'Message must be at least 5 characters.';
		}
		setFieldErrors(errors);
		return Object.keys(errors).length === 0;
	};

	const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		setStatusMsg(null);

		if (!validate()) return;

		if (TURNSTILE_SITE_KEY && !turnstileToken) {
			setStatusMsg({
				type: 'error',
				text: 'Please complete the human verification challenge before sending.',
			});
			return;
		}

		startTransition(async () => {
			try {
				await sendContactEmailAction({
					name: name.trim(),
					email: email.trim(),
					message: message.trim(),
					website, // Honeypot
					elapsedMs: Math.max(0, Date.now() - mountedAtRef.current),
					turnstileToken: turnstileToken || undefined,
				});

				setStatusMsg({
					type: 'success',
					text: "Your message was delivered successfully! Thank you for reaching out; I'll get back to you soon.",
				});
				setName('');
				setEmail('');
				setMessage('');
				setFieldErrors({});
				setTurnstileToken('');
				if (turnstileWidgetIdRef.current && window.turnstile) {
					window.turnstile.reset(turnstileWidgetIdRef.current);
				}
			} catch (err) {
				setTurnstileToken('');
				if (turnstileWidgetIdRef.current && window.turnstile) {
					window.turnstile.reset(turnstileWidgetIdRef.current);
				}
				const errorText =
					err instanceof Error
						? err.message
						: 'Message delivery failed. Please send an email directly using the mailto link below.';
				setStatusMsg({
					type: 'error',
					text: errorText,
				});
			}
		});
	};

	return (
		<div className="rounded-xl border border-surface0 bg-base p-6 sm:p-8 shadow-lg font-sans flex-1 h-full flex flex-col justify-between">
			<div className="space-y-1 border-b border-surface0 pb-4">
				<h2 className="text-xl font-bold text-text font-mono">Send a Message</h2>
				<p className="text-xs text-subtext0">
					Drop a note regarding opportunities, collaboration, or questions.
				</p>
			</div>

			{statusMsg?.type === 'success' && (
				<div
					role="status"
					aria-live="polite"
					className="rounded-lg bg-green/10 border border-green/30 p-4 text-xs font-mono text-green flex items-start gap-3"
				>
					<CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-0.5" />
					<div className="space-y-1">
						<div className="font-bold">Message Sent</div>
						<div className="text-subtext0 font-sans">{statusMsg.text}</div>
					</div>
				</div>
			)}

			{statusMsg?.type === 'error' && (
				<div
					role="alert"
					aria-live="assertive"
					className="rounded-lg bg-red/10 border border-red/30 p-4 text-xs font-mono text-red flex items-start gap-3"
				>
					<AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
					<div className="space-y-1.5 flex-1">
						<div className="font-bold">Delivery Notice</div>
						<div className="text-subtext0 font-sans leading-relaxed">{statusMsg.text}</div>
						<div className="pt-1">
							<a
								href={`mailto:${recipientEmail}?subject=Direct%20Inquiry%20via%20Portfolio&body=${encodeURIComponent(
									message,
								)}`}
								className="inline-flex items-center gap-1.5 text-xs text-peach hover:underline font-mono"
							>
								<Mail className="w-3.5 h-3.5" />
								<span>Click here to open email client directly</span>
							</a>
						</div>
					</div>
				</div>
			)}

			<form
				onSubmit={handleSubmit}
				className="space-y-4 flex-1 flex flex-col justify-between pt-6"
				noValidate
			>
				{/* Name Field */}
				<div className="space-y-1.5">
					<label htmlFor="contact-name" className="block text-xs font-mono text-text font-semibold">
						Your Name <span className="text-accent">*</span>
					</label>
					<input
						id="contact-name"
						type="text"
						value={name}
						onChange={(e) => {
							setName(e.target.value);
							if (fieldErrors.name) setFieldErrors((prev) => ({ ...prev, name: undefined }));
						}}
						disabled={isPending}
						placeholder="Jane Doe"
						className={`w-full rounded-lg border px-3.5 py-2.5 text-sm bg-base text-text transition-colors focus:outline-none ${
							fieldErrors.name
								? 'border-red focus:border-red focus:ring-1 focus:ring-red'
								: 'border-surface0 focus:border-accent'
						} disabled:opacity-50`}
						aria-required="true"
						aria-invalid={Boolean(fieldErrors.name)}
						aria-describedby={fieldErrors.name ? 'contact-name-error' : undefined}
					/>
					{fieldErrors.name && (
						<p id="contact-name-error" className="text-xs font-mono text-red">
							{fieldErrors.name}
						</p>
					)}
				</div>

				{/* Email Field */}
				<div className="space-y-1.5">
					<label
						htmlFor="contact-email"
						className="block text-xs font-mono text-text font-semibold"
					>
						Your Email <span className="text-accent">*</span>
					</label>
					<input
						id="contact-email"
						type="email"
						value={email}
						onChange={(e) => {
							setEmail(e.target.value);
							if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
						}}
						disabled={isPending}
						placeholder="jane@example.com"
						className={`w-full rounded-lg border px-3.5 py-2.5 text-sm bg-base text-text transition-colors focus:outline-none ${
							fieldErrors.email
								? 'border-red focus:border-red focus:ring-1 focus:ring-red'
								: 'border-surface0 focus:border-accent'
						} disabled:opacity-50`}
						aria-required="true"
						aria-invalid={Boolean(fieldErrors.email)}
						aria-describedby={fieldErrors.email ? 'contact-email-error' : undefined}
					/>
					{fieldErrors.email && (
						<p id="contact-email-error" className="text-xs font-mono text-red">
							{fieldErrors.email}
						</p>
					)}
				</div>

				{/* Message Field */}
				<div className="space-y-1.5">
					<label
						htmlFor="contact-message"
						className="block text-xs font-mono text-text font-semibold"
					>
						Message <span className="text-accent">*</span>
					</label>
					<textarea
						id="contact-message"
						rows={4}
						value={message}
						onChange={(e) => {
							setMessage(e.target.value);
							if (fieldErrors.message) setFieldErrors((prev) => ({ ...prev, message: undefined }));
						}}
						disabled={isPending}
						placeholder="Hello Harshil, I would like to discuss..."
						className={`w-full rounded-lg border px-3.5 py-2.5 text-sm bg-base text-text transition-colors focus:outline-none resize-y ${
							fieldErrors.message
								? 'border-red focus:border-red focus:ring-1 focus:ring-red'
								: 'border-surface0 focus:border-accent'
						} disabled:opacity-50`}
						aria-required="true"
						aria-invalid={Boolean(fieldErrors.message)}
						aria-describedby={fieldErrors.message ? 'contact-message-error' : undefined}
					/>
					{fieldErrors.message && (
						<p id="contact-message-error" className="text-xs font-mono text-red">
							{fieldErrors.message}
						</p>
					)}
				</div>

				{/* Honeypot Field (off-screen rather than display:none so scripted bots still fill it) */}
				<div className="sr-only" aria-hidden="true">
					<label htmlFor="contact-website">Website</label>
					<input
						id="contact-website"
						name="website"
						type="text"
						tabIndex={-1}
						autoComplete="off"
						value={website}
						onChange={(e) => setWebsite(e.target.value)}
					/>
				</div>

				{TURNSTILE_SITE_KEY && <div ref={turnstileContainerRef} className="pt-1" />}

				{/* Submit Button */}
				<div className="pt-2 mt-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3">
					<button
						type="submit"
						disabled={isPending}
						className="px-6 py-2.5 rounded-lg bg-accent text-accent-fg font-mono text-xs font-bold uppercase tracking-wider hover:brightness-110 active:scale-95 transition-all shadow-md cursor-pointer disabled:opacity-50 inline-flex items-center justify-center gap-2"
					>
						{isPending ? (
							<>
								<span className="w-3.5 h-3.5 border-2 border-accent-fg border-t-transparent rounded-full animate-spin" />
								<span>Sending...</span>
							</>
						) : (
							<>
								<Send className="w-3.5 h-3.5" />
								<span>Send Message</span>
							</>
						)}
					</button>

					<a
						href={`mailto:${recipientEmail}`}
						className="text-xs font-mono text-subtext0 hover:text-accent transition-colors"
					>
						Or email directly: {recipientEmail}
					</a>
				</div>
			</form>
		</div>
	);
}
