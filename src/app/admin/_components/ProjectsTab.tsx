'use client';

import {
	Check,
	ChevronDown,
	ChevronUp,
	Eye,
	EyeOff,
	FileCode2,
	FolderGit2,
	Home,
	LayoutGrid,
	Loader2,
	Pencil,
	Plus,
	RefreshCw,
	Save,
	Star,
	Trash2,
	X,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import type React from 'react';
import { useEffect, useMemo, useState, useTransition } from 'react';
import {
	deleteProjectAction,
	fetchGithubReadmeAction,
	fetchGithubRepoAction,
	fetchUserGithubReposAction,
	type GithubRepoSummary,
	saveProjectAction,
	updateProjectsOrderAction,
} from '@/app/actions';
import { ProjectMarkdown } from '@/components/projects/ProjectMarkdown';
import { ProjectCard } from '@/components/resume/ProjectCard';
import { FileUpload } from '@/components/ui/FileUpload';
import type { Project } from '@/types';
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

type ProjectFilter = 'all' | 'featured' | 'standard';
type PreviewMode = 'card' | 'docs';

export function ProjectsTab({ initialProjects }: { initialProjects: Project[] }) {
	const router = useRouter();
	const { showToast } = useAdminToast();
	const [items, setItems] = useState<Project[]>(initialProjects);
	const [editing, setEditing] = useState<Partial<Project> | null>(null);
	const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);
	const [tagInput, setTagInput] = useState('');
	const [searchQuery, setSearchQuery] = useState('');
	const [filter, setFilter] = useState<ProjectFilter>('all');
	const [showPreview, setShowPreview] = useState(true);
	const [previewMode, setPreviewMode] = useState<PreviewMode>('card');

	useEffect(() => {
		setItems(initialProjects);
	}, [initialProjects]);

	const [importMode, setImportMode] = useState<'list' | 'url'>('list');
	const [githubUrl, setGithubUrl] = useState('');
	const [githubUsername, setGithubUsername] = useState('erzer12');
	const [userRepos, setUserRepos] = useState<GithubRepoSummary[]>([]);
	const [selectedRepoUrl, setSelectedRepoUrl] = useState('');
	const [isFetchingGithub, setIsFetchingGithub] = useState(false);
	const [isFetchingUserRepos, setIsFetchingUserRepos] = useState(false);
	const [isSyncingReadme, setIsSyncingReadme] = useState(false);
	const [isPending, startTransition] = useTransition();

	const featuredHomeIds = useMemo(() => {
		const ids = items
			.filter((p) => p.featured)
			.slice(0, 2)
			.map((p) => p.id);
		return new Map<string, number>(ids.map((id, idx) => [id, idx + 1]));
	}, [items]);

	const filteredItems = useMemo(() => {
		const query = searchQuery.trim().toLowerCase();
		return items.filter((project) => {
			if (filter === 'featured' && !project.featured) return false;
			if (filter === 'standard' && project.featured) return false;
			if (!query) return true;
			return (
				project.title.toLowerCase().includes(query) ||
				project.description.toLowerCase().includes(query) ||
				project.slug.toLowerCase().includes(query) ||
				(project.category ?? '').toLowerCase().includes(query) ||
				project.tags.some((t) => t.toLowerCase().includes(query))
			);
		});
	}, [items, filter, searchQuery]);

	const isFiltered = filter !== 'all' || searchQuery.trim().length > 0;

	const previewProject: Project | null = editing
		? {
				id: editing.id || 'preview',
				title: editing.title?.trim() || 'Untitled Project',
				slug:
					editing.slug?.trim() ||
					(editing.title || 'untitled-project').toLowerCase().replace(/[^a-z0-9]+/g, '-'),
				description:
					editing.description?.trim() ||
					'Write a concise summary to see how this card reads on the homepage and projects gallery.',
				long_description: editing.long_description || '',
				image: editing.image || '',
				tags: editing.tags || [],
				github: editing.github || '',
				live: editing.live || '',
				category: editing.category || '',
				date: editing.date || '',
				featured: Boolean(editing.featured),
				order: editing.order ?? items.length,
				created_at: editing.created_at || new Date().toISOString(),
			}
		: null;

	function handleNew() {
		setEditing({
			title: '',
			slug: '',
			description: '',
			long_description: '',
			image: '',
			tags: [],
			github: '',
			live: '',
			category: '',
			date: '',
			featured: false,
			order: items.length,
		});
		setTagInput('');
		setGithubUrl('');
		setSelectedRepoUrl('');
		setPreviewMode('card');
	}

	function handleEdit(proj: Project) {
		setEditing({ ...proj });
		setTagInput('');
		setPreviewMode('card');
	}

	function handleChange(
		e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
	) {
		const { name, value, type } = e.target;
		setEditing((prev) =>
			prev
				? {
						...prev,
						[name]:
							type === 'checkbox'
								? (e.target as HTMLInputElement).checked
								: name === 'order'
									? Number(value)
									: value,
					}
				: prev,
		);
	}

	function handleAddTag() {
		const clean = tagInput.trim();
		if (!clean || !editing) return;
		const currentTags = editing.tags || [];
		if (!currentTags.includes(clean)) {
			setEditing({ ...editing, tags: [...currentTags, clean] });
		}
		setTagInput('');
	}

	function handleRemoveTag(tagToRemove: string) {
		if (!editing) return;
		setEditing({
			...editing,
			tags: (editing.tags || []).filter((t) => t !== tagToRemove),
		});
	}

	function handleImageUpload(url: string) {
		setEditing((prev) => (prev ? { ...prev, image: url } : prev));
		showToast('Cover image uploaded and attached to project.', 'success');
	}

	async function handleGithubImport() {
		if (!githubUrl) return;
		setIsFetchingGithub(true);
		try {
			const data = await fetchGithubRepoAction(githubUrl);
			setEditing((prev) =>
				prev
					? {
							...prev,
							title: prev.title || data.title,
							slug:
								prev.slug ||
								data.title
									.toLowerCase()
									.replace(/[^a-z0-9]+/g, '-')
									.replace(/(^-|-$)/g, ''),
							description: prev.description || data.description,
							long_description: prev.long_description || data.readme || '',
							live: prev.live || data.live || '',
							github: githubUrl,
							tags: prev.tags?.length
								? prev.tags
								: [data.language, ...(data.tags || [])].filter((t): t is string => Boolean(t)),
						}
					: prev,
			);
			setGithubUrl('');
			showToast('Imported repository metadata & README from GitHub!', 'success');
		} catch (err) {
			const errorMessage = err instanceof Error ? err.message : 'Failed to import from GitHub';
			showToast(errorMessage, 'error');
		} finally {
			setIsFetchingGithub(false);
		}
	}

	async function handleFetchUserRepos() {
		setIsFetchingUserRepos(true);
		try {
			const repos = await fetchUserGithubReposAction(githubUsername);
			setUserRepos(repos);
			if (repos.length === 0) {
				showToast(`No public repositories found for ${githubUsername}.`, 'error');
			} else {
				showToast(`Found ${repos.length} repositories for ${githubUsername}!`, 'success');
			}
		} catch (err) {
			const errorMessage =
				err instanceof Error ? err.message : 'Failed to fetch repositories from GitHub';
			showToast(errorMessage, 'error');
		} finally {
			setIsFetchingUserRepos(false);
		}
	}

	async function handleSelectRepo(repoUrl: string) {
		setSelectedRepoUrl(repoUrl);
		if (!repoUrl) return;
		const repo = userRepos.find((r) => r.html_url === repoUrl);
		if (!repo) return;

		setEditing((prev) =>
			prev
				? {
						...prev,
						title: prev.title || repo.name,
						slug:
							prev.slug ||
							repo.name
								.toLowerCase()
								.replace(/[^a-z0-9]+/g, '-')
								.replace(/(^-|-$)/g, ''),
						description: prev.description || repo.description || '',
						github: repo.html_url,
						live: prev.live || repo.homepage || '',
						tags: prev.tags?.length
							? prev.tags
							: [repo.language, ...(repo.topics || [])].filter((t): t is string => Boolean(t)),
					}
				: prev,
		);

		try {
			const readme = await fetchGithubReadmeAction(repo.html_url);
			if (readme) {
				setEditing((prev) =>
					prev && !prev.long_description ? { ...prev, long_description: readme } : prev,
				);
			}
		} catch {
			// README optional
		}

		showToast(`Autofilled project form from ${repo.name}!`, 'success');
	}

	async function handleSyncReadme() {
		if (!editing?.github) return;
		setIsSyncingReadme(true);
		try {
			const readme = await fetchGithubReadmeAction(editing.github);
			setEditing((prev) => (prev ? { ...prev, long_description: readme } : prev));
			showToast('Synced README.md from GitHub into project documentation.', 'success');
		} catch (err) {
			const errorMessage = err instanceof Error ? err.message : 'Failed to sync README.md';
			showToast(errorMessage, 'error');
		} finally {
			setIsSyncingReadme(false);
		}
	}

	function handleSave(e: React.FormEvent) {
		e.preventDefault();
		if (!editing) return;
		startTransition(async () => {
			try {
				await saveProjectAction(editing);
				showToast('Project saved and published.', 'success');
				const now = new Date().toISOString();
				const savedSlug = editing.slug?.trim() || 'project';
				setItems((prev) => {
					if (editing.id) {
						return prev.map((item) =>
							item.id === editing.id ? ({ ...item, ...editing, slug: savedSlug } as Project) : item,
						);
					}
					return [
						...prev,
						{
							id: `temp-${Date.now()}`,
							title: editing.title || 'Untitled',
							slug: savedSlug,
							description: editing.description || '',
							long_description: editing.long_description || '',
							image: editing.image || '',
							tags: editing.tags || [],
							github: editing.github || '',
							live: editing.live || '',
							category: editing.category || '',
							date: editing.date || '',
							featured: Boolean(editing.featured),
							order: editing.order ?? prev.length,
							created_at: now,
						},
					];
				});
				setEditing(null);
				router.refresh();
			} catch (err) {
				showToast(err instanceof Error ? err.message : 'Failed to save project.', 'error');
			}
		});
	}

	function handleConfirmDelete() {
		if (!deleteTarget) return;
		const targetId = deleteTarget.id;
		startTransition(async () => {
			try {
				await deleteProjectAction(targetId);
				setItems((prev) => prev.filter((item) => item.id !== targetId));
				if (editing?.id === targetId) setEditing(null);
				setDeleteTarget(null);
				showToast('Project deleted.', 'success');
				router.refresh();
			} catch (err) {
				showToast(err instanceof Error ? err.message : 'Failed to delete project.', 'error');
			}
		});
	}

	function handleReorder(newOrder: Project[]) {
		const reindexed = newOrder.map((p, idx) => ({ ...p, order: idx }));
		setItems(reindexed);
		startTransition(async () => {
			try {
				await updateProjectsOrderAction(reindexed.map((p, idx) => ({ id: p.id, order: idx })));
				showToast('Project display order saved.', 'success');
				router.refresh();
			} catch {
				showToast('Failed to save project display order.', 'error');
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

	const featuredCount = items.filter((p) => p.featured).length;

	return (
		<div className="space-y-6 font-mono">
			<AdminSectionToolbar
				icon={<FolderGit2 className="w-4 h-4" />}
				title="Projects Catalog"
				count={items.length}
				liveHref="/projects"
				liveLabel="View /projects"
				searchValue={searchQuery}
				onSearchChange={setSearchQuery}
				searchPlaceholder="Filter by title, tag, slug, or category..."
				actions={
					<>
						{editing && (
							<button
								type="button"
								onClick={() => setShowPreview((p) => !p)}
								className="inline-flex items-center gap-1.5 rounded-lg border border-surface0 bg-mantle px-3 py-2 text-xs font-medium text-subtext1 hover:border-surface1 hover:text-text transition-colors"
							>
								{showPreview ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
								<span>{showPreview ? 'Hide Preview' : 'Show Preview'}</span>
							</button>
						)}
						<button
							type="button"
							onClick={handleNew}
							className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3.5 py-2 text-xs font-semibold text-accent-fg hover:brightness-110 active:scale-[0.98] transition-all"
						>
							<Plus className="w-3.5 h-3.5" />
							<span>New Project</span>
						</button>
					</>
				}
			/>

			{/* Filter Pills + Homepage Slot Note */}
			<div className="flex flex-wrap items-center justify-between gap-3">
				<div className="flex items-center gap-1.5 rounded-lg border border-surface0 bg-mantle p-1 text-xs">
					{(
						[
							{ id: 'all', label: `All (${items.length})` },
							{ id: 'featured', label: `Featured (${featuredCount})` },
							{ id: 'standard', label: `Standard (${items.length - featuredCount})` },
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

				<p className="text-[11px] text-subtext0 flex items-center gap-1.5">
					<Home className="w-3.5 h-3.5 text-accent" />
					<span>
						Homepage <code className="text-text">/</code> showcases the top 2 featured projects.
					</span>
				</p>
			</div>

			{/* Editor + Split Live Preview */}
			{editing && (
				<div
					className={`grid grid-cols-1 gap-6 items-start ${showPreview ? 'xl:grid-cols-12' : ''}`}
				>
					<form
						onSubmit={handleSave}
						className={showPreview ? 'xl:col-span-7 space-y-5' : 'space-y-5'}
					>
						<AdminCard className="p-5 sm:p-6 space-y-5 border-accent/40">
							<div className="flex items-center justify-between border-b border-surface0/80 pb-4">
								<div className="flex items-center gap-2">
									<FolderGit2 className="w-4 h-4 text-accent" />
									<h3 className="text-sm font-bold text-text uppercase tracking-wider">
										{editing.id ? `Edit: ${editing.title || 'Project'}` : 'Create New Project'}
									</h3>
								</div>
								<button
									type="button"
									onClick={() => setEditing(null)}
									aria-label="Close project editor"
									className="p-1.5 rounded-lg text-subtext0 hover:text-text hover:bg-surface0 transition-colors"
								>
									<X className="w-4 h-4" />
								</button>
							</div>

							{/* GitHub Autofill Assistant (New Project Only) */}
							{!editing.id && (
								<div className="rounded-xl border border-surface0 bg-mantle p-4 space-y-3">
									<div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-surface0/70 pb-2.5">
										<div className="flex items-center gap-2">
											<FolderGit2 className="w-4 h-4 text-accent" />
											<span className="text-xs font-bold text-text uppercase tracking-wider">
												Autofill from GitHub
											</span>
										</div>
										<div className="flex items-center gap-1 text-[11px]">
											<button
												type="button"
												onClick={() => setImportMode('list')}
												className={`px-2.5 py-1 rounded-md font-semibold transition-colors ${
													importMode === 'list'
														? 'bg-accent text-accent-fg'
														: 'text-subtext0 hover:text-text hover:bg-surface0/60'
												}`}
											>
												Your Repositories
											</button>
											<button
												type="button"
												onClick={() => setImportMode('url')}
												className={`px-2.5 py-1 rounded-md font-semibold transition-colors ${
													importMode === 'url'
														? 'bg-accent text-accent-fg'
														: 'text-subtext0 hover:text-text hover:bg-surface0/60'
												}`}
											>
												Direct URL
											</button>
										</div>
									</div>

									{importMode === 'list' ? (
										<div className="space-y-3">
											<div className="flex flex-col sm:flex-row gap-2">
												<input
													value={githubUsername}
													onChange={(e) => setGithubUsername(e.target.value)}
													placeholder="GitHub username (e.g. erzer12)"
													className="admin-input-modern text-xs py-2 flex-1"
												/>
												<button
													type="button"
													onClick={handleFetchUserRepos}
													disabled={isFetchingUserRepos || !githubUsername}
													className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-surface0 hover:bg-surface1 text-xs font-semibold text-text border border-surface1 transition-colors disabled:opacity-50 shrink-0"
												>
													{isFetchingUserRepos ? (
														<Loader2 className="w-3.5 h-3.5 animate-spin" />
													) : (
														<span>Fetch Repos</span>
													)}
												</button>
											</div>

											{userRepos.length > 0 && (
												<select
													value={selectedRepoUrl}
													onChange={(e) => handleSelectRepo(e.target.value)}
													className="admin-input-modern text-xs py-2 w-full cursor-pointer"
												>
													<option value="">
														-- Choose from {userRepos.length} repositories --
													</option>
													{userRepos.map((repo) => (
														<option key={repo.id} value={repo.html_url}>
															{repo.name} {repo.language ? `(${repo.language})` : ''}
															{repo.description ? ` — ${repo.description.slice(0, 50)}...` : ''}
														</option>
													))}
												</select>
											)}
										</div>
									) : (
										<div className="flex flex-col sm:flex-row gap-2">
											<input
												value={githubUrl}
												onChange={(e) => setGithubUrl(e.target.value)}
												placeholder="https://github.com/org/repo"
												className="admin-input-modern text-xs py-2 flex-1"
											/>
											<button
												type="button"
												onClick={handleGithubImport}
												disabled={isFetchingGithub || !githubUrl}
												className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-accent text-accent-fg text-xs font-semibold hover:brightness-110 transition-all disabled:opacity-50 shrink-0"
											>
												{isFetchingGithub ? (
													<Loader2 className="w-3.5 h-3.5 animate-spin" />
												) : (
													<span>Import &amp; Fill</span>
												)}
											</button>
										</div>
									)}
								</div>
							)}

							<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
								<AdminField id="proj-title" label="Project Title *">
									<input
										id="proj-title"
										name="title"
										required
										value={editing.title ?? ''}
										onChange={handleChange}
										placeholder="SignBridge AI"
										className="admin-input-modern"
									/>
								</AdminField>

								<AdminField id="proj-slug" label="URL Slug *">
									<input
										id="proj-slug"
										name="slug"
										required
										value={editing.slug ?? ''}
										onChange={handleChange}
										placeholder="signbridge-ai"
										className="admin-input-modern"
									/>
								</AdminField>

								<AdminField id="proj-category" label="Category">
									<input
										id="proj-category"
										name="category"
										value={editing.category ?? ''}
										onChange={handleChange}
										placeholder="AI / ML, Full Stack, Tool"
										className="admin-input-modern"
									/>
								</AdminField>

								<AdminField id="proj-date" label="Date / Timeline">
									<input
										id="proj-date"
										name="date"
										value={editing.date ?? ''}
										onChange={handleChange}
										placeholder="Mar 2026"
										className="admin-input-modern"
									/>
								</AdminField>

								<AdminField id="proj-github" label="GitHub Repository URL">
									<input
										id="proj-github"
										name="github"
										value={editing.github ?? ''}
										onChange={handleChange}
										placeholder="https://github.com/erzer12/..."
										className="admin-input-modern"
									/>
								</AdminField>

								<AdminField id="proj-live" label="Live Demo URL">
									<input
										id="proj-live"
										name="live"
										value={editing.live ?? ''}
										onChange={handleChange}
										placeholder="https://demo.example.com"
										className="admin-input-modern"
									/>
								</AdminField>
							</div>

							<AdminField
								id="proj-desc"
								label="Short Card Summary *"
								hint="Displayed on Homepage and /projects cards."
							>
								<textarea
									id="proj-desc"
									name="description"
									required
									rows={2}
									value={editing.description ?? ''}
									onChange={handleChange}
									placeholder="Real-time American Sign Language translator using MediaPipe and PyTorch..."
									className="admin-input-modern resize-none"
								/>
							</AdminField>

							{/* Project Documentation / README + Sync README */}
							<div className="space-y-2">
								<div className="flex flex-wrap items-center justify-between gap-2">
									<label
										htmlFor="proj-long"
										className="block text-[11px] font-semibold uppercase tracking-wider text-subtext1"
									>
										Documentation / README Markdown (/projects/[slug])
									</label>
									{editing.github && (
										<button
											type="button"
											onClick={handleSyncReadme}
											disabled={isSyncingReadme}
											className="inline-flex items-center gap-1.5 rounded-lg border border-surface0 bg-mantle px-2.5 py-1 text-[11px] font-semibold text-subtext1 hover:border-accent/50 hover:text-accent transition-colors disabled:opacity-50"
										>
											{isSyncingReadme ? (
												<Loader2 className="w-3 h-3 animate-spin" />
											) : (
												<RefreshCw className="w-3 h-3" />
											)}
											<span>Sync GitHub README</span>
										</button>
									)}
								</div>
								<textarea
									id="proj-long"
									name="long_description"
									rows={8}
									value={editing.long_description ?? ''}
									onChange={handleChange}
									placeholder="Write your own Markdown (supports ```mermaid diagrams) or click Sync GitHub README above. If left blank with a GitHub link, README.md loads automatically on /projects/[slug]."
									className="admin-input-modern font-mono text-xs leading-relaxed"
								/>
							</div>

							{/* Tags */}
							<AdminField label="Tech Stack Tags">
								<div className="space-y-2.5">
									<div className="flex gap-2">
										<input
											value={tagInput}
											onChange={(e) => setTagInput(e.target.value)}
											onKeyDown={(e) => {
												if (e.key === 'Enter') {
													e.preventDefault();
													handleAddTag();
												}
											}}
											placeholder="Add stack tag (e.g. Next.js, PyTorch) and press Enter"
											className="admin-input-modern flex-1 text-xs"
										/>
										<button
											type="button"
											onClick={handleAddTag}
											className="px-3.5 py-2 rounded-lg border border-surface1 bg-surface0 text-xs font-semibold text-text hover:border-accent/50 hover:text-accent transition-colors"
										>
											Add
										</button>
									</div>
									{(editing.tags || []).length > 0 && (
										<div className="flex flex-wrap gap-1.5">
											{(editing.tags || []).map((tag) => (
												<span
													key={tag}
													className="inline-flex items-center gap-1 rounded-md border border-surface0 bg-mantle px-2 py-0.5 text-[11px] text-subtext1"
												>
													<span>{tag}</span>
													<button
														type="button"
														onClick={() => handleRemoveTag(tag)}
														aria-label={`Remove ${tag}`}
														className="text-overlay0 hover:text-red transition-colors"
													>
														<X className="w-3 h-3" />
													</button>
												</span>
											))}
										</div>
									)}
								</div>
							</AdminField>

							{/* Cover Image Upload & URL */}
							<div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
								<AdminField label="Cover Image Upload">
									<FileUpload
										accept="image/*"
										label="Upload Project Cover"
										helperText="Shown on /projects cards & detail page"
										onUploadSuccess={handleImageUpload}
									/>
								</AdminField>

								<AdminField id="proj-image" label="Or Image URL">
									<div className="space-y-2">
										<input
											id="proj-image"
											name="image"
											value={editing.image ?? ''}
											onChange={handleChange}
											placeholder="https://... or /uploads/cover.png"
											className="admin-input-modern text-xs"
										/>
										{editing.image && (
											<button
												type="button"
												onClick={() => setEditing({ ...editing, image: '' })}
												className="text-[11px] text-red hover:underline"
											>
												Remove cover image
											</button>
										)}
									</div>
								</AdminField>
							</div>

							{/* Featured Toggle & Save */}
							<div className="flex flex-wrap items-center justify-between gap-4 border-t border-surface0/80 pt-4">
								<label className="inline-flex items-center gap-2.5 cursor-pointer select-none text-xs font-medium text-text">
									<input
										type="checkbox"
										name="featured"
										checked={Boolean(editing.featured)}
										onChange={handleChange}
										className="h-4 w-4 rounded border-surface1 bg-mantle accent-accent cursor-pointer"
									/>
									<Star className="w-3.5 h-3.5 text-yellow" />
									<span>Feature on Homepage (Top 2 featured appear on /)</span>
								</label>

								<div className="flex items-center gap-2">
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
										<span>{isPending ? 'Saving...' : 'Save Project'}</span>
									</button>
								</div>
							</div>
						</AdminCard>
					</form>

					{/* Live Preview Column */}
					{showPreview && previewProject && (
						<div className="xl:col-span-5 xl:sticky xl:top-24 space-y-3">
							<LivePreviewFrame
								title={previewMode === 'card' ? 'Card View Preview' : 'README / Docs Preview'}
								routeBadge={
									previewMode === 'card' ? '/ & /projects' : `/projects/${previewProject.slug}`
								}
							>
								<div className="space-y-4">
									{/* Switcher between Card & Docs */}
									<div className="flex items-center gap-1 rounded-lg border border-surface0 bg-mantle p-1 text-xs">
										<button
											type="button"
											onClick={() => setPreviewMode('card')}
											className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-md px-2.5 py-1.5 font-medium transition-colors ${
												previewMode === 'card'
													? 'bg-base text-accent shadow-sm'
													: 'text-subtext0 hover:text-text'
											}`}
										>
											<LayoutGrid className="w-3.5 h-3.5" />
											<span>Cards</span>
										</button>
										<button
											type="button"
											onClick={() => setPreviewMode('docs')}
											className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-md px-2.5 py-1.5 font-medium transition-colors ${
												previewMode === 'docs'
													? 'bg-base text-accent shadow-sm'
													: 'text-subtext0 hover:text-text'
											}`}
										>
											<FileCode2 className="w-3.5 h-3.5" />
											<span>README / Docs</span>
										</button>
									</div>

									{previewMode === 'card' ? (
										<div className="space-y-5">
											<div className="space-y-2">
												<div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-subtext0">
													<span>/projects Gallery Card</span>
													<span>with preview</span>
												</div>
												<ProjectCard project={previewProject} index={0} showPreview={true} />
											</div>

											<div className="space-y-2">
												<div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-subtext0">
													<span>Homepage / Slot</span>
													<span>compact text card</span>
												</div>
												<ProjectCard project={previewProject} index={0} showPreview={false} />
											</div>
										</div>
									) : (
										<div className="max-h-[70vh] overflow-y-auto pr-1 space-y-4">
											<div className="border-b border-surface0/80 pb-3">
												<h4 className="text-base font-bold text-text">{previewProject.title}</h4>
												<p className="mt-1 text-xs text-subtext0">{previewProject.description}</p>
											</div>
											{previewProject.long_description?.trim() ? (
												<ProjectMarkdown content={previewProject.long_description} />
											) : (
												<p className="text-xs italic text-overlay1">
													Add custom Markdown or sync GitHub README.md above to preview it here.
													When left blank on a GitHub project, README.md is fetched live on
													/projects/[slug].
												</p>
											)}
										</div>
									)}
								</div>
							</LivePreviewFrame>
						</div>
					)}
				</div>
			)}

			{/* Sortable Projects List */}
			{isFiltered ? (
				<div className="space-y-2.5">
					<p className="text-[11px] text-subtext0">
						Showing {filteredItems.length} matching projects. Clear filter/search to drag-reorder.
					</p>
					{filteredItems.length === 0 ? (
						<AdminCard className="p-8 text-center text-xs text-subtext0">
							No projects match your current filter.
						</AdminCard>
					) : (
						filteredItems.map((proj) => (
							<AdminCard
								key={proj.id}
								className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 transition-colors ${
									editing?.id === proj.id
										? 'border-accent/60 bg-accent/[0.03]'
										: 'hover:border-surface1'
								}`}
							>
								<ProjectListRowContent
									proj={proj}
									homeSlot={featuredHomeIds.get(proj.id)}
									onEdit={() => handleEdit(proj)}
									onDelete={() => setDeleteTarget(proj)}
								/>
							</AdminCard>
						))
					)}
				</div>
			) : (
				<SortableEntityList
					items={items}
					onReorder={handleReorder}
					emptyText="No projects created yet. Click New Project to import from GitHub or create one manually."
					renderItem={(proj, idx) => (
						<SortableRowWrapper key={proj.id} id={proj.id}>
							{({ attributes, listeners }) => (
								<ProjectListRowContent
									proj={proj}
									position={idx + 1}
									canMoveUp={idx > 0 && !isPending}
									canMoveDown={idx < items.length - 1 && !isPending}
									onMoveUp={() => handleMove(idx, 'up')}
									onMoveDown={() => handleMove(idx, 'down')}
									homeSlot={featuredHomeIds.get(proj.id)}
									dragHandle={<DragHandle attributes={attributes} listeners={listeners} />}
									onEdit={() => handleEdit(proj)}
									onDelete={() => setDeleteTarget(proj)}
								/>
							)}
						</SortableRowWrapper>
					)}
				/>
			)}

			<ConfirmDeleteModal
				open={Boolean(deleteTarget)}
				title="Delete Project"
				itemName={deleteTarget?.title}
				description="This permanently removes the project from the homepage, projects catalog, and detail page."
				isDeleting={isPending}
				onCancel={() => setDeleteTarget(null)}
				onConfirm={handleConfirmDelete}
			/>
		</div>
	);
}

function ProjectListRowContent({
	proj,
	position,
	canMoveUp,
	canMoveDown,
	onMoveUp,
	onMoveDown,
	homeSlot,
	dragHandle,
	onEdit,
	onDelete,
}: {
	proj: Project;
	position?: number;
	canMoveUp?: boolean;
	canMoveDown?: boolean;
	onMoveUp?: () => void;
	onMoveDown?: () => void;
	homeSlot?: number;
	dragHandle?: React.ReactNode;
	onEdit: () => void;
	onDelete: () => void;
}) {
	return (
		<>
			<div className="flex items-start gap-3 min-w-0 flex-1">
				{dragHandle && (
					<div className="pt-0.5 shrink-0 flex items-center gap-1.5">
						{dragHandle}
						{position && (
							<span className="rounded bg-mantle border border-surface0 px-1.5 py-0.5 text-[10px] font-bold text-subtext0">
								#{position}
							</span>
						)}
					</div>
				)}
				<div className="space-y-1.5 min-w-0">
					<div className="flex flex-wrap items-center gap-2">
						<h4 className="text-sm font-bold text-text truncate">{proj.title}</h4>
						{homeSlot && (
							<span className="inline-flex items-center gap-1 rounded-full bg-accent/15 border border-accent/30 px-2 py-0.5 text-[10px] font-semibold text-accent">
								<Home className="w-2.5 h-2.5" />
								Home #{homeSlot}
							</span>
						)}
						{proj.featured && !homeSlot && (
							<span className="inline-flex items-center gap-1 rounded-full bg-yellow/10 border border-yellow/30 px-2 py-0.5 text-[10px] font-semibold text-yellow">
								<Star className="w-2.5 h-2.5" />
								Featured
							</span>
						)}
						{proj.category && (
							<span className="rounded-md bg-mantle border border-surface0 px-2 py-0.5 text-[10px] text-subtext0">
								{proj.category}
							</span>
						)}
					</div>

					<p className="text-xs text-subtext0 line-clamp-2">{proj.description}</p>

					<div className="flex flex-wrap items-center gap-1.5 pt-0.5">
						<code className="text-[10px] text-overlay1">/projects/{proj.slug}</code>
						{proj.long_description?.trim() && (
							<span className="inline-flex items-center gap-1 text-[10px] text-green">
								<Check className="w-3 h-3" />
								Docs / README
							</span>
						)}
						{proj.tags.slice(0, 5).map((tag) => (
							<span
								key={tag}
								className="rounded bg-mantle px-1.5 py-0.5 text-[10px] text-subtext1 border border-surface0/70"
							>
								{tag}
							</span>
						))}
						{proj.tags.length > 5 && (
							<span className="text-[10px] text-overlay1">+{proj.tags.length - 5}</span>
						)}
					</div>
				</div>
			</div>

			<div className="flex items-center gap-1 shrink-0">
				{onMoveUp && (
					<button
						type="button"
						onClick={onMoveUp}
						disabled={!canMoveUp}
						aria-label={`Move ${proj.title} up`}
						className="p-1.5 rounded-lg text-subtext0 hover:text-text hover:bg-surface0/60 disabled:opacity-30 transition-colors"
					>
						<ChevronUp className="w-4 h-4" />
					</button>
				)}
				{onMoveDown && (
					<button
						type="button"
						onClick={onMoveDown}
						disabled={!canMoveDown}
						aria-label={`Move ${proj.title} down`}
						className="p-1.5 rounded-lg text-subtext0 hover:text-text hover:bg-surface0/60 disabled:opacity-30 transition-colors"
					>
						<ChevronDown className="w-4 h-4" />
					</button>
				)}
				<button
					type="button"
					onClick={onEdit}
					aria-label={`Edit ${proj.title}`}
					className="p-2 rounded-lg text-subtext0 hover:text-accent hover:bg-accent/10 transition-colors"
				>
					<Pencil className="w-4 h-4" />
				</button>
				<button
					type="button"
					onClick={onDelete}
					aria-label={`Delete ${proj.title}`}
					className="p-2 rounded-lg text-subtext0 hover:text-red hover:bg-red/10 transition-colors"
				>
					<Trash2 className="w-4 h-4" />
				</button>
			</div>
		</>
	);
}
