import { SITE_URL } from '@/src/utils/resume';

export const dynamic = 'force-static';

const AI_AGENTS = [
	'GPTBot',
	'OAI-SearchBot',
	'ChatGPT-User',
	'ClaudeBot',
	'Claude-User',
	'Claude-SearchBot',
	'PerplexityBot',
	'Perplexity-User',
	'Google-Extended',
	'Applebot-Extended',
	'CCBot',
];

const DISALLOW = ['Disallow: /monitoring', 'Disallow: /api/views/'];

const body = [
	`# For language models: ${SITE_URL}/llms.txt (full text: ${SITE_URL}/llms-full.txt)`,
	`# Every page has a markdown version at <url>.md, or send Accept: text/markdown.`,
	`# MCP server: ${SITE_URL}/api/mcp`,
	'',
	'User-agent: *',
	'Allow: /',
	...DISALLOW,
	'',
	...AI_AGENTS.map((agent) => `User-agent: ${agent}`),
	'Allow: /',
	...DISALLOW,
	'',
	`Sitemap: ${SITE_URL}/sitemap.xml`,
	'',
].join('\n');

export function GET() {
	return new Response(body, {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
			'Cache-Control': 'public, max-age=86400',
		},
	});
}
