import { postUrl } from '@/lib/agent-content';
import { sitemapArt } from '@/lib/discovery-art';
import { getAllPosts } from '@/lib/mdx';
import { SITE_URL } from '@/src/utils/resume';

export const dynamic = 'force-static';

function xmlText(value: string) {
	return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

export async function GET() {
	const posts = await getAllPosts();
	const routes = ['', '/writings', '/resume', '/setup'].map(
		(path) => `  <url><loc>${xmlText(SITE_URL + path)}</loc></url>`
	);
	const writings = posts.map(({ slug, frontMatter }) => {
		const { cover, updatedAt, publishedAt } = frontMatter;
		return [
			'  <url>',
			`    <loc>${xmlText(postUrl(slug))}</loc>`,
			...(cover
				? [`    <image:image><image:loc>${xmlText(new URL(cover, SITE_URL).href)}</image:loc></image:image>`]
				: []),
			`    <lastmod>${xmlText(updatedAt || publishedAt)}</lastmod>`,
			'  </url>',
		].join('\n');
	});

	const xml = [
		'<?xml version="1.0" encoding="UTF-8"?>',
		sitemapArt,
		'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
		...routes,
		...writings,
		'</urlset>',
		'',
	].join('\n');

	return new Response(xml, {
		headers: { 'Content-Type': 'application/xml', 'Cache-Control': 'public, max-age=0, must-revalidate' },
	});
}
