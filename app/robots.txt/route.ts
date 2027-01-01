import { robotsArt } from '@/lib/discovery-art';
import { SITE_URL } from '@/src/utils/resume';

export const dynamic = 'force-static';

const SEARCH_AND_RETRIEVAL = [
	'OAI-SearchBot',
	'ChatGPT-User',
	'Claude-SearchBot',
	'Claude-User',
	'Claude-Agent',
	'PerplexityBot',
	'Perplexity-User',
	'Meta-WebIndexer',
	'Meta-ExternalFetcher',
	'Amzn-SearchBot',
	'Amzn-User',
];

// Mirror actual crawler names in the Vercel deny rule. The Extended tokens
// control downstream use and must never block Googlebot or Applebot requests.
const OPT_OUT = [
	'GPTBot',
	'ClaudeBot',
	'Meta-ExternalAgent',
	'Meta-ExternalAds',
	'Amazonbot',
	'CCBot',
	'Google-Extended',
	'Applebot-Extended',
];

const PUBLIC_ACCESS = ['Allow: /', 'Disallow: /monitoring', 'Disallow: /api/views/', 'Disallow: /api/traffic/'];

const body = [
	robotsArt,
	'',
	`# For language models: ${SITE_URL}/llms.txt (full text: ${SITE_URL}/llms-full.txt)`,
	`# Every page has a markdown version at <url>.md, or send Accept: text/markdown.`,
	`# MCP server: ${SITE_URL}/api/mcp`,
	'',
	'User-agent: *',
	...PUBLIC_ACCESS,
	'',
	...SEARCH_AND_RETRIEVAL.map((agent) => `User-agent: ${agent}`),
	...PUBLIC_ACCESS,
	'',
	...OPT_OUT.map((agent) => `User-agent: ${agent}`),
	'Disallow: /',
	'',
	'User-agent: __usage_ai-training',
	'Disallow: /',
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
