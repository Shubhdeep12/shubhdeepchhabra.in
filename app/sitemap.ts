import { MetadataRoute } from 'next';
import { postUrl } from '@/lib/agent-content';
import { getAllPosts } from '@/lib/mdx';
import { SITE_URL } from '@/src/utils/resume';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
	const blogs = await getAllPosts();

	const blogEntries = blogs.map((blog) => ({
		url: postUrl(blog.slug),
		lastModified: blog.frontMatter.updatedAt || blog.frontMatter.publishedAt,
		images: blog.frontMatter.cover ? [new URL(blog.frontMatter.cover, SITE_URL).href] : undefined,
	}));

	const routes = ['', '/writings', '/resume', '/setup'].map((path) => ({ url: `${SITE_URL}${path}` }));

	return [...routes, ...blogEntries];
}
