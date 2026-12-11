import createMDX from '@next/mdx';
import { withSentryConfig } from '@sentry/nextjs';
import { rehypeAccessibleEmojis } from 'rehype-accessible-emojis';
import rehypeAutolinkHeadings from 'rehype-autolink-headings';
import rehypePrettyCode from 'rehype-pretty-code';
import rehypeSlug from 'rehype-slug';
import remarkGfm from 'remark-gfm';
import remarkUnwrapImages from 'remark-unwrap-images';

/** @type {import('next').NextConfig} */

const ContentSecurityPolicy = `
  default-src 'self' vercel.live;
  script-src 'self' 'unsafe-eval' 'unsafe-inline' cdn.vercel-insights.com vercel.live www.googletagmanager.com/gtag/js;
  style-src 'self' 'unsafe-inline';
  img-src * blob: data:;
  media-src 'none';
  connect-src *;
  font-src 'self';
`.replace(/\n/g, '');

const securityHeaders = [
	{ key: 'Content-Security-Policy', value: ContentSecurityPolicy },
	{ key: 'Referrer-Policy', value: 'origin-when-cross-origin' },
	{ key: 'X-Frame-Options', value: 'DENY' },
	{ key: 'X-Content-Type-Options', value: 'nosniff' },
	{ key: 'X-DNS-Prefetch-Control', value: 'on' },
	{ key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains; preload' },
	{ key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
];

const ACCEPTS_MARKDOWN = { type: 'header', key: 'accept', value: '(.*)text/markdown(.*)' };

// HTML pages and their markdown twins. `route` is the handler behind the public .md URL, when they differ.
const MARKDOWN_PAGES = [
	{ page: '/', markdown: '/index.md', extra: ', </llms.txt>; rel="describedby"; type="text/plain"' },
	{ page: '/writings', markdown: '/writings.md' },
	// Slugs never contain dots, so this doesn't also match /writings/<slug>.md.
	{ page: '/writings/:slug([^/.]+)', markdown: '/writings/:slug.md', route: '/md/writings/:slug' },
	{ page: '/setup', markdown: '/setup.md' },
	{
		page: '/resume',
		markdown: '/resume.md',
		extra:
			', </resume.json>; rel="alternate"; type="application/json", </resume/Shubhdeep_Chhabra.pdf>; rel="alternate"; type="application/pdf"',
	},
];

const mdxOptions = {
	remarkPlugins: [remarkGfm, remarkUnwrapImages],
	rehypePlugins: [
		rehypeSlug,
		[
			rehypePrettyCode,
			{
				theme: 'one-dark-pro',
				onVisitLine(node) {
					if (node.children.length === 0) {
						node.children = [{ type: 'text', value: ' ' }];
					}
				},
				onVisitHighlightedLine(node) {
					node.properties.className.push('line--highlighted');
				},
				onVisitHighlightedWord(node) {
					node.properties.className = ['word--highlighted'];
				},
			},
		],
		[rehypeAutolinkHeadings, { properties: { className: ['anchor'] } }],
		rehypeAccessibleEmojis,
	],
};

const withMDX = createMDX({
	extension: /\.mdx?$/,
	options: mdxOptions,
});

const nextConfig = {
	images: {
		qualities: [75, 85, 95],
	},
	async redirects() {
		return [
			{
				source: '/:path*',
				has: [{ type: 'host', value: 'www\\.okshubh\\.in' }],
				destination: 'https://okshubh.in/:path*',
				permanent: true,
			},
			{ source: '/about', destination: '/', permanent: true },
			{ source: '/projects', destination: '/', permanent: true },
			{
				source: '/blog/Razorpay-Integration-with-Reactjs-and-Node',
				destination: '/writings/razorpay-integration-in-reactjs',
				permanent: true,
			},
			{
				source: '/blog/What-are-Design-Tokens-How-to-Create-Design-tokens-in-React',
				destination: '/writings/design-tokens-nextjs',
				permanent: true,
			},
			{
				source: '/blog/Structuring-SEO-and-Format-of-a-page-in-Nextjs-Effectively',
				destination: '/writings/seo-format-nextjs',
				permanent: true,
			},
			{
				source: '/blog/Connect-Database-with-nodejs-Part-1-MongoDB-using-Mongoose',
				destination: '/writings/connect-mongodb-with-nodejs',
				permanent: true,
			},
			{
				source: '/blog/Why-Did-Discord-Go-From-MongoDB-To-Cassandra-Then-ScyllaDB-Simplified',
				destination: '/writings/discord-mongodb-cassandra-scylladb',
				permanent: true,
			},
			{ source: '/blog', destination: '/writings', permanent: true },
			{ source: '/blog/:slug*', destination: '/writings/:slug*', permanent: true },
		];
	},
	async rewrites() {
		return {
			beforeFiles: [
				// Markdown twin of every article. Next can't name a folder `[slug].md`, so it lives under /md.
				{ source: '/writings/:slug([^/.]+).md', destination: '/md/writings/:slug' },
				...MARKDOWN_PAGES.map(({ page, markdown, route }) => ({
					source: page,
					has: [ACCEPTS_MARKDOWN],
					destination: route ?? markdown,
				})),
			],
			fallback: [{ source: '/:path*', has: [ACCEPTS_MARKDOWN], destination: '/md/not-found' }],
		};
	},
	headers() {
		return [
			{
				source: '/(.*)',
				headers: [...securityHeaders, { key: 'Content-Signal', value: 'search=yes, ai-input=yes, ai-train=yes' }],
			},
			// The Markdown handler supplies its own canonical Link header.
			...MARKDOWN_PAGES.map(({ page, markdown, extra = '' }) => ({
				source: page,
				missing: [ACCEPTS_MARKDOWN],
				headers: [
					{ key: 'Vary', value: 'Accept' },
					{ key: 'Link', value: `<${markdown}>; rel="alternate"; type="text/markdown"${extra}` },
				],
			})),
			{
				// Search should land on /resume, not the PDF.
				source: '/resume/:file*.pdf',
				headers: [{ key: 'X-Robots-Tag', value: 'noindex' }],
			},
			{
				// /md/* only exists as a rewrite target; the public URLs are the .md ones.
				source: '/md/:path*',
				headers: [{ key: 'X-Robots-Tag', value: 'noindex' }],
			},
		];
	},
	// The MCP server reads posts from disk at request time; make sure they ship with the function.
	outputFileTracingIncludes: {
		'/api/mcp': ['./blog/**/*'],
	},
	pageExtensions: ['js', 'jsx', 'ts', 'tsx', 'md', 'mdx'],
};

const config = withSentryConfig(
	withMDX(nextConfig),
	{
		silent: true,
		org: 'shubhdeep-chhabra',
		project: 'shubhdeepchhabra',
	},
	{
		widenClientFileUpload: true,
		transpileClientSDK: true,
		tunnelRoute: '/monitoring',
		hideSourceMaps: true,
		disableLogger: true,
	}
);

export default config;
