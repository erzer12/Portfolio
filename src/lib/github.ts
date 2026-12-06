export type ContributionDay = {
	date: string;
	count: number;
	level: 0 | 1 | 2 | 3 | 4;
};

export type GitHubContributionsData = {
	total: number;
	contributions: ContributionDay[];
	currentStreak: number;
	longestStreak: number;
};

export type Commit = {
	message: string;
	repo: string;
	time: string;
	sha?: string;
	url?: string;
};

export type Language = {
	name: string;
	percentage: number;
	color: string;
};

export type GithubLanguageStat = {
	name: string;
	bytes: number;
	percent: number;
	color: string;
};

export type GithubRepoTelemetry = {
	owner: string;
	repo: string;
	fullName: string;
	description: string;
	stars: number;
	forks: number;
	watchers: number;
	openIssues: number;
	defaultBranch: string;
	primaryLanguage: string | null;
	languages: GithubLanguageStat[];
	topics: string[];
	homepage: string | null;
	license: string | null;
	pushedAt: string;
	ogImageUrl: string;
	latestCommit?: {
		sha: string;
		message: string;
		date: string;
		url: string;
	};
};

export const DEFAULT_GITHUB_USERNAME = 'erzer12';

const LANGUAGE_COLORS: Record<string, string> = {
	TypeScript: '#3178c6',
	JavaScript: '#f1e05a',
	Python: '#3572A5',
	'Jupyter Notebook': '#DA5B0B',
	Rust: '#dea584',
	Go: '#00ADD8',
	Java: '#b07219',
	'C++': '#f34b7d',
	C: '#555555',
	'C#': '#178600',
	Ruby: '#701516',
	Swift: '#F05138',
	Kotlin: '#A97BFF',
	Dart: '#00B4AB',
	CSS: '#563d7c',
	HTML: '#e34c26',
	Shell: '#89e051',
	Dockerfile: '#384d54',
	SQL: '#e38c00',
	Vue: '#41b883',
	Svelte: '#ff3e00',
	Lua: '#000080',
	PHP: '#4F5D95',
	Nix: '#7e7eff',
};

export const FALLBACK_COMMITS: Commit[] = [
	{
		message: 'feat: stream live GitHub activity and showcase metrics',
		repo: 'Portfolio',
		time: 'Recently',
	},
];

export const FALLBACK_LANGUAGES: Language[] = [
	{ name: 'TypeScript', percentage: 58, color: '#3178c6' },
	{ name: 'Python', percentage: 24, color: '#3572A5' },
	{ name: 'CSS / Tailwind', percentage: 12, color: '#563d7c' },
	{ name: 'JavaScript', percentage: 6, color: '#f1e05a' },
];

/**
 * Extract GitHub username from a profile URL, falling back cleanly if unavailable.
 */
export function extractGithubUsername(
	githubUrl?: string | null,
	fallback = DEFAULT_GITHUB_USERNAME,
): string {
	if (!githubUrl) return fallback;
	const match = githubUrl.trim().match(/github\.com\/([^/#?]+)/i);
	return match?.[1] || fallback;
}

/**
 * Extract { owner, repo } from a GitHub repository URL.
 */
export function parseGithubRepoUrl(url?: string | null): { owner: string; repo: string } | null {
	if (!url) return null;
	const match = url.trim().match(/github\.com\/([^/]+)\/([^/#?]+)/i);
	if (!match) return null;
	const owner = match[1];
	const repo = match[2].replace(/\.git$/i, '');
	if (!owner || !repo) return null;
	return { owner, repo };
}

/**
 * Derive preview image URL: explicit uploaded/custom image first, then GitHub OpenGraph preview.
 */
export function getProjectPreviewImage(
	image?: string | null,
	githubUrl?: string | null,
): string | null {
	if (image && image.trim().length > 0) {
		return image.trim();
	}
	const parsed = parseGithubRepoUrl(githubUrl);
	if (!parsed) return null;
	return `https://opengraph.githubassets.com/1/${parsed.owner}/${parsed.repo}`;
}

function buildGithubHeaders(
	includeAuth = true,
	accept = 'application/vnd.github+json',
): Record<string, string> {
	const headers: Record<string, string> = {
		'User-Agent': 'Portfolio-App',
		Accept: accept,
	};
	const token = typeof process !== 'undefined' ? process.env.GITHUB_TOKEN?.trim() : undefined;
	if (includeAuth && token) {
		headers.Authorization = `Bearer ${token}`;
	}
	return headers;
}

async function fetchGitHub(
	url: string,
	init?: RequestInit & { next?: { revalidate?: number } },
	accept = 'application/vnd.github+json',
): Promise<Response> {
	const hasAuth = typeof process !== 'undefined' && Boolean(process.env.GITHUB_TOKEN?.trim());
	let res = await fetch(url, {
		...init,
		headers: {
			...buildGithubHeaders(hasAuth, accept),
			...((init?.headers as Record<string, string>) || {}),
		},
	});

	if (hasAuth && (res.status === 401 || res.status === 403)) {
		res = await fetch(url, {
			...init,
			headers: {
				...buildGithubHeaders(false, accept),
				...((init?.headers as Record<string, string>) || {}),
			},
		});
	}

	return res;
}

function getRelativeTime(dateString: string): string {
	try {
		const diffMs = Date.now() - new Date(dateString).getTime();
		const diffMins = Math.floor(diffMs / 60000);
		const diffHours = Math.floor(diffMins / 60);
		const diffDays = Math.floor(diffHours / 24);
		if (diffMins < 60) return `${Math.max(1, diffMins)}m ago`;
		if (diffHours < 24) return `${diffHours}h ago`;
		return `${diffDays}d ago`;
	} catch {
		return 'recently';
	}
}

/**
 * Retrieve the latest commit SHA for the user's Portfolio repository.
 */
export async function getLatestPortfolioCommitSha(
	username = DEFAULT_GITHUB_USERNAME,
): Promise<string> {
	if (typeof process !== 'undefined' && process.env.VERCEL_GIT_COMMIT_SHA) {
		return process.env.VERCEL_GIT_COMMIT_SHA.slice(0, 7);
	}

	try {
		const res = await fetchGitHub(
			`https://api.github.com/repos/${encodeURIComponent(username)}/Portfolio/commits?per_page=1`,
			{ next: { revalidate: 300 } },
		);
		if (res.ok) {
			const data = (await res.json()) as Array<{ sha?: string }>;
			if (Array.isArray(data) && data[0]?.sha) {
				return data[0].sha.slice(0, 7);
			}
		}
	} catch {
		// GitHub API unavailable
	}

	return '3b18d67';
}

async function fetchRecentCommitsFromFeed(username: string): Promise<Commit[]> {
	try {
		const res = await fetch(`https://github.com/${encodeURIComponent(username)}.atom`, {
			next: { revalidate: 300 },
			headers: { 'User-Agent': 'Portfolio-App' },
		});
		if (!res.ok) return [];

		const xml = await res.text();
		const entries = xml.split('<entry>');
		const commits: (Commit & { rawDate: number })[] = [];

		for (const entry of entries.slice(1)) {
			if (!entry.includes('repo-push')) continue;
			const contentMatch = entry.match(/<content type="html">([\s\S]*?)<\/content>/);
			if (!contentMatch) continue;

			const html = contentMatch[1]
				.replace(/&lt;/g, '<')
				.replace(/&gt;/g, '>')
				.replace(/&quot;/g, '"')
				.replace(/&amp;/g, '&');

			const repoMatch = html.match(
				/href="\/[^/]+\/([^"/]+)"[^>]*rel="noreferrer">[^<]+\/[^<]+<\/a>/,
			);
			const repo = repoMatch ? repoMatch[1] : '';
			const timeMatch = html.match(/datetime="([^"]+)"/);
			const timeStr = timeMatch ? timeMatch[1] : '';
			const time = timeStr ? getRelativeTime(timeStr) : 'recently';

			const commitBlockMatch = html.match(/<div class="commits[^"]*">([\s\S]*?)<\/div>/);
			if (commitBlockMatch) {
				for (const item of commitBlockMatch[1].split('<li').slice(1)) {
					const shaMatch = item.match(/href="\/[^/]+\/[^/]+\/commit\/([a-f0-9]+)"/);
					const msgMatch = item.match(/<blockquote>([\s\S]*?)<\/blockquote>/);
					const sha = shaMatch ? shaMatch[1] : '';
					const rawMsg = msgMatch ? msgMatch[1].trim() : 'Commit changes';
					const message = rawMsg
						.replace(/&hellip;/g, '…')
						.replace(/<[^>]+>/g, '')
						.trim();

					if (sha && repo) {
						commits.push({
							message,
							repo,
							time,
							sha: sha.slice(0, 7),
							url: `https://github.com/${username}/${repo}/commit/${sha}`,
							rawDate: timeStr ? new Date(timeStr).getTime() : 0,
						});
					}
				}
			}
		}

		return commits
			.sort((a, b) => b.rawDate - a.rawDate)
			.slice(0, 5)
			.map(({ rawDate: _, ...commit }) => commit);
	} catch {
		return [];
	}
}

export async function getRecentCommits(username = DEFAULT_GITHUB_USERNAME): Promise<Commit[]> {
	try {
		const eventsRes = await fetchGitHub(
			`https://api.github.com/users/${encodeURIComponent(username)}/events/public?per_page=50`,
			{ next: { revalidate: 300 } },
		);

		if (!eventsRes.ok) {
			const feedCommits = await fetchRecentCommitsFromFeed(username);
			return feedCommits.length > 0 ? feedCommits : FALLBACK_COMMITS;
		}

		const events = await eventsRes.json();
		if (!Array.isArray(events) || events.length === 0) {
			const feedCommits = await fetchRecentCommitsFromFeed(username);
			return feedCommits.length > 0 ? feedCommits : FALLBACK_COMMITS;
		}

		type GitHubPushEvent = {
			type: string;
			created_at?: string;
			repo?: { name?: string };
			payload?: {
				head?: string;
				ref?: string;
				commits?: Array<{ sha?: string; message?: string }>;
			};
		};

		const pushEvents = (events as GitHubPushEvent[]).filter(
			(e) => e.type === 'PushEvent' && (e.payload?.head || e.payload?.commits?.length),
		);

		const selectedEvents: GitHubPushEvent[] = [];
		const seenShas = new Set<string>();
		for (const pe of pushEvents) {
			const sha = pe.payload?.head || pe.payload?.commits?.[pe.payload.commits.length - 1]?.sha;
			if (sha && !seenShas.has(sha)) {
				seenShas.add(sha);
				selectedEvents.push(pe);
			}
			if (selectedEvents.length >= 5) break;
		}

		if (selectedEvents.length === 0) {
			const feedCommits = await fetchRecentCommitsFromFeed(username);
			return feedCommits.length > 0 ? feedCommits : FALLBACK_COMMITS;
		}

		const commitResults = await Promise.allSettled(
			selectedEvents.map(async (event): Promise<Commit & { rawDate: number }> => {
				const repoFullName = event.repo?.name ?? '';
				const repoName = repoFullName.split('/')[1] || repoFullName;
				const sha =
					event.payload?.head ||
					event.payload?.commits?.[event.payload.commits.length - 1]?.sha ||
					'';
				const eventDate = event.created_at ? new Date(event.created_at).getTime() : Date.now();

				if (event.payload?.commits?.length) {
					const raw = event.payload.commits[event.payload.commits.length - 1];
					return {
						message: raw?.message?.split('\n')[0] || 'Commit changes',
						repo: repoName,
						time: event.created_at ? getRelativeTime(event.created_at) : 'recently',
						sha: sha ? sha.slice(0, 7) : '',
						url: sha
							? `https://github.com/${repoFullName}/commit/${sha}`
							: `https://github.com/${repoFullName}`,
						rawDate: eventDate,
					};
				}

				const commitRes = await fetchGitHub(
					`https://api.github.com/repos/${repoFullName}/commits/${sha}`,
					{ next: { revalidate: 300 } },
				);

				if (!commitRes.ok) {
					return {
						message: `Pushed commits to ${event.payload?.ref?.replace('refs/heads/', '') || 'branch'}`,
						repo: repoName,
						time: event.created_at ? getRelativeTime(event.created_at) : 'recently',
						sha: sha ? sha.slice(0, 7) : '',
						url: sha
							? `https://github.com/${repoFullName}/commit/${sha}`
							: `https://github.com/${repoFullName}`,
						rawDate: eventDate,
					};
				}

				const commitData = await commitRes.json();
				const commitDateStr = commitData.commit?.author?.date || event.created_at;
				const commitDate = commitDateStr ? new Date(commitDateStr).getTime() : eventDate;

				return {
					message: commitData.commit?.message?.split('\n')[0] || 'Commit changes',
					repo: repoName,
					time: commitDateStr ? getRelativeTime(commitDateStr) : 'recently',
					sha: sha ? sha.slice(0, 7) : '',
					url:
						commitData.html_url ||
						(sha
							? `https://github.com/${repoFullName}/commit/${sha}`
							: `https://github.com/${repoFullName}`),
					rawDate: commitDate,
				};
			}),
		);

		const validCommits = commitResults
			.filter(
				(r): r is PromiseFulfilledResult<Commit & { rawDate: number }> => r.status === 'fulfilled',
			)
			.map((r) => r.value)
			.sort((a, b) => b.rawDate - a.rawDate)
			.map(({ rawDate: _, ...commit }) => commit);

		if (validCommits.length > 0) return validCommits;
		const feedCommits = await fetchRecentCommitsFromFeed(username);
		return feedCommits.length > 0 ? feedCommits : FALLBACK_COMMITS;
	} catch {
		const feedCommits = await fetchRecentCommitsFromFeed(username);
		return feedCommits.length > 0 ? feedCommits : FALLBACK_COMMITS;
	}
}

export async function getLanguageStats(username = DEFAULT_GITHUB_USERNAME): Promise<Language[]> {
	try {
		const reposRes = await fetchGitHub(
			`https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=pushed&direction=desc&per_page=20`,
			{ next: { revalidate: 3600 } },
		);
		if (!reposRes.ok) return FALLBACK_LANGUAGES;

		const repos = await reposRes.json();
		if (!Array.isArray(repos)) return FALLBACK_LANGUAGES;

		const ownRepos = (repos as Array<{ name: string; fork?: boolean }>)
			.filter((r) => !r.fork)
			.slice(0, 10);

		const langResults = await Promise.all(
			ownRepos.map(async (repo) => {
				try {
					const res = await fetchGitHub(
						`https://api.github.com/repos/${encodeURIComponent(username)}/${encodeURIComponent(repo.name)}/languages`,
						{ next: { revalidate: 3600 } },
					);
					if (!res.ok) return {};
					return (await res.json()) as Record<string, number>;
				} catch {
					return {};
				}
			}),
		);

		const totals: Record<string, number> = {};
		for (const langMap of langResults) {
			for (const [lang, bytes] of Object.entries(langMap)) {
				totals[lang] = (totals[lang] ?? 0) + bytes;
			}
		}

		const totalBytes = Object.values(totals).reduce((a, b) => a + b, 0);
		if (totalBytes === 0) return FALLBACK_LANGUAGES;

		const sorted = Object.entries(totals)
			.sort(([, a], [, b]) => b - a)
			.slice(0, 6)
			.map(([name, bytes]) => ({
				name,
				percentage: Math.round((bytes / totalBytes) * 100),
				color: LANGUAGE_COLORS[name] ?? '#8b949e',
			}));

		const sum = sorted.reduce((a, l) => a + l.percentage, 0);
		if (sorted.length > 0 && sum !== 100) {
			sorted[0].percentage += 100 - sum;
		}

		return sorted.length > 0 ? sorted : FALLBACK_LANGUAGES;
	} catch {
		return FALLBACK_LANGUAGES;
	}
}

/**
 * Fetch live repository telemetry, language breakdown, and latest commit for a GitHub project.
 */
export async function getGithubRepoTelemetry(
	githubUrl?: string | null,
): Promise<GithubRepoTelemetry | null> {
	const parsed = parseGithubRepoUrl(githubUrl);
	if (!parsed) return null;

	const { owner, repo } = parsed;
	const baseUrl = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;

	try {
		const [repoRes, langRes, commitsRes] = await Promise.all([
			fetchGitHub(baseUrl, { next: { revalidate: 1800 } }),
			fetchGitHub(`${baseUrl}/languages`, { next: { revalidate: 1800 } }),
			fetchGitHub(`${baseUrl}/commits?per_page=1`, { next: { revalidate: 1800 } }),
		]);

		if (!repoRes.ok) return null;

		const repoData = (await repoRes.json()) as {
			full_name?: string;
			description?: string | null;
			stargazers_count?: number;
			forks_count?: number;
			watchers_count?: number;
			open_issues_count?: number;
			default_branch?: string;
			language?: string | null;
			topics?: string[];
			homepage?: string | null;
			license?: { spdx_id?: string; name?: string } | null;
			pushed_at?: string;
		};

		let languages: GithubLanguageStat[] = [];
		if (langRes.ok) {
			const langMap = (await langRes.json()) as Record<string, number>;
			const totalBytes = Object.values(langMap).reduce((sum, b) => sum + b, 0);
			if (totalBytes > 0) {
				languages = Object.entries(langMap)
					.sort((a, b) => b[1] - a[1])
					.slice(0, 5)
					.map(([name, bytes]) => ({
						name,
						bytes,
						percent: Math.round((bytes / totalBytes) * 1000) / 10,
						color: LANGUAGE_COLORS[name] || 'var(--color-accent)',
					}));
			}
		}

		let latestCommit: GithubRepoTelemetry['latestCommit'];
		if (commitsRes.ok) {
			const commits = (await commitsRes.json()) as Array<{
				sha?: string;
				html_url?: string;
				commit?: {
					message?: string;
					committer?: { date?: string };
				};
			}>;
			const first = commits[0];
			if (first?.sha && first.commit?.message) {
				latestCommit = {
					sha: first.sha.slice(0, 7),
					message: first.commit.message.split('\n')[0],
					date: first.commit.committer?.date || '',
					url: first.html_url || `${githubUrl}/commit/${first.sha}`,
				};
			}
		}

		return {
			owner,
			repo,
			fullName: repoData.full_name || `${owner}/${repo}`,
			description: repoData.description || '',
			stars: repoData.stargazers_count ?? 0,
			forks: repoData.forks_count ?? 0,
			watchers: repoData.watchers_count ?? 0,
			openIssues: repoData.open_issues_count ?? 0,
			defaultBranch: repoData.default_branch || 'main',
			primaryLanguage: repoData.language || null,
			languages,
			topics: Array.isArray(repoData.topics) ? repoData.topics : [],
			homepage: repoData.homepage || null,
			license:
				repoData.license?.spdx_id && repoData.license.spdx_id !== 'NOASSERTION'
					? repoData.license.spdx_id
					: null,
			pushedAt: repoData.pushed_at || '',
			ogImageUrl: `https://opengraph.githubassets.com/1/${owner}/${repo}`,
			latestCommit,
		};
	} catch {
		return null;
	}
}

/**
 * Fetch raw README.md from a GitHub repo and normalize relative image links.
 */
export async function fetchGithubRepoMetadata(owner: string, repo: string) {
	const res = await fetchGitHub(
		`https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`,
		{ cache: 'no-store' },
	);
	if (!res.ok) {
		throw new Error(`Failed to fetch repo (${res.status})`);
	}
	return res.json();
}

export async function fetchGithubReadme(
	owner: string,
	repo: string,
	branch = 'main',
): Promise<string> {
	const res = await fetchGitHub(
		`https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/readme`,
		{ cache: 'no-store' },
		'application/vnd.github.raw+json',
	);
	if (!res.ok) {
		throw new Error(`Could not fetch README.md (${res.status})`);
	}
	const raw = await res.text();
	const rawBase = `https://raw.githubusercontent.com/${owner}/${repo}/${branch}`;

	return raw.replace(
		/!\[([^\]]*)\]\((?!https?:\/\/|data:|#)([^)]+)\)/g,
		(_match, alt: string, relPath: string) => {
			const cleanPath = relPath.replace(/^\.?\//, '');
			return `![${alt}](${rawBase}/${cleanPath})`;
		},
	);
}
