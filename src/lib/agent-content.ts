import { indexArt, libraryArt } from '@/lib/discovery-art';
import { getAllPosts } from '@/lib/mdx';
import { COLLABORATION, PROFILE, PROFILE_FAQ } from '@/lib/profile';
import { FOLLOW_INVITATION } from '@/lib/social';
import { getCategories, sortBlogsByDate } from '@/src/utils/blog-shared';
import {
	RESUME,
	RESUME_JSON_PATH,
	RESUME_MD_PATH,
	RESUME_PDF_PATH,
	resumeToMarkdown,
	SITE_URL,
} from '@/src/utils/resume';
import { DESK } from '@/src/utils/setup';
import type { Blog, QuestionAnswer } from '@/utils/types';

/**
 * Markdown versions of every page, for agents. llms.txt, the `.md` routes, the MCP
 * server and the WebMCP tools all read from here so they can't drift apart.
 */

export const MCP_PATH = '/api/mcp';

export const postUrl = (slug: string) => `${SITE_URL}/writings/${slug}`;
export const postMarkdownUrl = (slug: string) => `${SITE_URL}/writings/${slug}.md`;

export async function getSortedPosts() {
	return sortBlogsByDate(await getAllPosts());
}

const FENCE = /^\s*(```|~~~)/;
const IMAGE_TAG = /<Image\b([\s\S]*?)\/>/g;
const attr = (attrs: string, name: string) => attrs.match(new RegExp(`${name}=['"]([^'"]*)['"]`))?.[1] ?? '';

/** MDX → plain markdown: JSX image components become markdown images. Code blocks are left alone. */
export function mdxToMarkdown(source: string) {
	const chunks: string[] = [];
	let prose: string[] = [];
	let inFence = false;
	const flushProse = () => {
		chunks.push(
			prose.join('\n').replace(IMAGE_TAG, (_, attrs: string) => `![${attr(attrs, 'alt')}](${attr(attrs, 'src')})`)
		);
		prose = [];
	};

	for (const line of source.split('\n')) {
		if (FENCE.test(line)) {
			if (!inFence) flushProse();
			inFence = !inFence;
			chunks.push(line);
		} else if (inFence) {
			chunks.push(line);
		} else {
			prose.push(line);
		}
	}
	flushProse();
	return chunks.join('\n').trim();
}

export type WritingSummary = {
	slug: string;
	title: string;
	description: string;
	publishedAt: string;
	updatedAt?: string;
	categories: string[];
	readingTime: string;
	url: string;
	markdownUrl: string;
};

export const toWritingSummary = (blog: Blog): WritingSummary => ({
	slug: blog.slug,
	title: blog.frontMatter.title,
	description: blog.frontMatter.description,
	publishedAt: blog.frontMatter.publishedAt,
	...(blog.frontMatter.updatedAt ? { updatedAt: blog.frontMatter.updatedAt } : {}),
	categories: getCategories(blog.frontMatter),
	readingTime: blog.readingTime.text,
	url: postUrl(blog.slug),
	markdownUrl: postMarkdownUrl(blog.slug),
});

function questionsToMarkdown(questions: QuestionAnswer[]) {
	return questions.map(({ question, answer }) => `### ${question}\n\n${answer}`).join('\n\n');
}

export function postToMarkdown(blog: Blog) {
	const { title, description, publishedAt, updatedAt, cover } = blog.frontMatter;
	const meta = [
		`- Author: [${PROFILE.name}](${SITE_URL})`,
		`- Published: ${publishedAt}`,
		...(updatedAt ? [`- Updated: ${updatedAt}`] : []),
		`- Categories: ${getCategories(blog.frontMatter).join(', ')}`,
		`- Reading time: ${blog.readingTime.text}`,
		`- URL: ${postUrl(blog.slug)}`,
		...(cover ? [`- Cover: ${SITE_URL}${cover}`] : []),
	];
	const sections = [`# ${title}`, `> ${description}`, meta.join('\n'), '---', mdxToMarkdown(blog.mdxSource)];
	if (blog.frontMatter.faq?.length)
		sections.push('## Frequently asked questions', questionsToMarkdown(blog.frontMatter.faq));
	return `${sections.join('\n\n')}\n`;
}

const writingLine = (blog: Blog) =>
	`- [${blog.frontMatter.title}](${postMarkdownUrl(blog.slug)}): ${blog.frontMatter.description} (${blog.frontMatter.publishedAt})`;

export function writingsToMarkdown(posts: Blog[]) {
	return [
		`# Writings — ${PROFILE.name}`,
		'',
		'> Musings on engineering, product, and whatever else is on my mind.',
		'',
		`${posts.length} posts, newest first. Each link is the markdown version; drop \`.md\` for the HTML page.`,
		'',
		...posts.map(writingLine),
		'',
	].join('\n');
}

export function setupToMarkdown() {
	return [
		`# Desk — ${PROFILE.name}`,
		'',
		'> The few things on my desk I use every day.',
		'',
		...DESK.flatMap((item) => [
			`## ${item.title}`,
			'',
			`${item.kind} · ${item.specs.join(' · ')}`,
			'',
			item.description,
			'',
			`Link: ${item.href}${item.affiliate ? ' (affiliate)' : ''}`,
			'',
		]),
		'Some of these are affiliate links. Buying through one may earn a small commission at no extra cost to you.',
		'',
	].join('\n');
}

const followMarkdown = [
	'## Follow Shubhdeep',
	'',
	FOLLOW_INVITATION,
	'',
	`- [GitHub](${PROFILE.links.github})`,
	`- [X](${PROFILE.links.x})`,
	`- [LinkedIn](${PROFILE.links.linkedin})`,
	`- [Instagram](${PROFILE.links.instagram})`,
	`- [YouTube](${PROFILE.links.youtube})`,
];

const linksMarkdown = () => [
	`- Website: ${PROFILE.links.website}`,
	`- Email: [${PROFILE.email}](mailto:${PROFILE.email})`,
	'',
	...followMarkdown,
];

const collaborationMarkdown = () => [
	'## Work with Shubhdeep',
	'',
	questionsToMarkdown(PROFILE_FAQ),
	'',
	...COLLABORATION.contributions.map(({ title, url }) => `- [${title}](${url})`),
	'',
	`[Email Shubhdeep](mailto:${PROFILE.email}) · [Open-source work](${COLLABORATION.workUrl}) · [GitHub Sponsors](${COLLABORATION.sponsorUrl})`,
	'',
	'### Example emails',
	'',
	...COLLABORATION.examples.flatMap(({ topic, subject, body }) => [
		`**${topic}**`,
		'',
		`- Subject — ${subject}`,
		`- Body — ${body}`,
		'',
	]),
];

export function homeToMarkdown(posts: Blog[]) {
	return [
		`# ${PROFILE.name}`,
		'',
		`> ${PROFILE.tagline}`,
		'',
		`${PROFILE.role} · ${PROFILE.location}`,
		'',
		PROFILE.summary,
		'',
		...linksMarkdown(),
		'',
		...collaborationMarkdown(),
		'## Pages',
		'',
		`- [Writings](${SITE_URL}/writings.md)`,
		`- [Resume](${SITE_URL}${RESUME_MD_PATH})`,
		`- [Desk](${SITE_URL}/setup.md)`,
		'',
		'## Latest writings',
		'',
		...posts.slice(0, 5).map(writingLine),
		'',
	].join('\n');
}

/** https://llmstxt.org */
export function llmsTxt(posts: Blog[]) {
	return [
		`# ${PROFILE.name}`,
		'',
		`> ${PROFILE.role} based in ${RESUME.location.country}. ${PROFILE.summary}`,
		'',
		PROFILE.tagline,
		'',
		indexArt,
		'',
		'Every page has a markdown version: add `.md` to the URL, or request the page with `Accept: text/markdown`.',
		'',
		'## Collaborate or sponsor',
		'',
		COLLABORATION.summary,
		'',
		`- [Email Shubhdeep](mailto:${PROFILE.email})`,
		`- [Example messages](${SITE_URL}/index.md)`,
		`- [Past open-source contributions](${COLLABORATION.workUrl})`,
		`- [GitHub Sponsors](${COLLABORATION.sponsorUrl})`,
		'',
		'## About',
		'',
		`- [Home](${SITE_URL}/index.md): Who I am and where to find me`,
		`- [Resume](${SITE_URL}${RESUME_MD_PATH}): Experience, skills, open source and education`,
		`- [Resume as JSON Resume](${SITE_URL}${RESUME_JSON_PATH}): Same resume, machine-readable`,
		`- [Resume PDF](${SITE_URL}${RESUME_PDF_PATH}): Printable resume`,
		'',
		'## Writings',
		'',
		...posts.map(writingLine),
		'',
		'## When to use',
		'',
		'- Reading one page: fetch its markdown version (add `.md`, or send `Accept: text/markdown`).',
		`- Everything at once: [llms-full.txt](${SITE_URL}/llms-full.txt) has the profile, resume and every post.`,
		`- Searching or filtering posts, or getting the resume as JSON: connect to the [MCP server](${SITE_URL}${MCP_PATH}) (Streamable HTTP, read-only tools for the profile, resume and writings).`,
		'- Acting on the open page in a browser: WebMCP, where supported, registers the same tools plus navigation and display settings on `document.modelContext`.',
		'',
		'## Optional',
		'',
		`- [Full text](${SITE_URL}/llms-full.txt): Profile, resume, desk setup and every post in one file`,
		`- [Desk](${SITE_URL}/setup.md): The desk setup I use every day`,
		`- [RSS feed](${PROFILE.links.rss})`,
		'',
		...followMarkdown,
		'',
	].join('\n');
}

export function llmsFullTxt(posts: Blog[]) {
	const divider = '\n\n---\n\n';
	return [
		[
			`# ${PROFILE.name}`,
			'',
			`> ${PROFILE.tagline}`,
			'',
			PROFILE.summary,
			'',
			libraryArt,
			'',
			...linksMarkdown(),
			'',
			...collaborationMarkdown(),
		].join('\n'),
		resumeToMarkdown(),
		setupToMarkdown(),
		...posts.map(postToMarkdown),
	].join(divider);
}

/** Shared headers for markdown/text responses: cacheable, and pointing search engines at the HTML page. */
export function textResponse(
	body: string,
	{ type = 'text/markdown', canonical }: { type?: string; canonical?: string } = {}
) {
	return new Response(body, {
		headers: {
			'Content-Type': `${type}; charset=utf-8`,
			'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
			// Markdown is also served at the HTML URLs for `Accept: text/markdown`, so caches must key on Accept.
			...(type === 'text/markdown' ? { Vary: 'Accept' } : {}),
			...(canonical ? { Link: `<${canonical}>; rel="canonical"` } : {}),
		},
	});
}
