import RSS from 'rss';
import { feedArt } from '@/lib/discovery-art';
import { getAllPosts } from '@/lib/mdx';

export async function GET() {
	const allBlogs = await getAllPosts();

	// Sort posts by date, newest first
	const sortedBlogs = allBlogs.sort(
		(a, b) => new Date(b.frontMatter.publishedAt).getTime() - new Date(a.frontMatter.publishedAt).getTime()
	);

	const feed = new RSS({
		title: 'Shubhdeep Chhabra',
		description:
			'Product-focused Software Engineer writing about software engineering, architecture, and practical product lessons.',
		site_url: 'https://okshubh.in/',
		feed_url: 'https://okshubh.in/feed.xml',
		language: 'en-US',
		pubDate: new Date().toUTCString(),
		image_url: 'https://okshubh.in/assets/shubhdeep-og.png',
		categories: ['Software Engineering', 'Web Development', 'React', 'Next.js', 'JavaScript', 'TypeScript'],
	});

	sortedBlogs.forEach((blog) => {
		feed.item({
			title: blog.frontMatter.title,
			guid: `https://okshubh.in/writings/${blog.slug}`,
			url: `https://okshubh.in/writings/${blog.slug}`,
			date: blog.frontMatter.publishedAt,
			description: blog.frontMatter.description,
			author: 'Shubhdeep Chhabra',
			categories: blog.frontMatter.categories || [],
		});
	});

	const xml = feed.xml({ indent: true }).replace('<rss ', `\n${feedArt}\n<rss `);
	return new Response(xml, {
		headers: {
			'Content-Type': 'application/rss+xml; charset=utf-8',
			'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
		},
	});
}
