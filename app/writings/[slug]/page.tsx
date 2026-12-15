import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { MDXRemoteProps } from 'next-mdx-remote/rsc';
import { MDXRemote } from 'next-mdx-remote/rsc';
import { postMarkdownUrl, postUrl } from '@/lib/agent-content';
import { getAllPosts, getPostBySlug } from '@/lib/mdx';
import { PROFILE, PROFILE_SOCIAL_IMAGE } from '@/lib/profile';
import mdxOptions from '@/mdxOptions.js';
import BlogFooter from '@/src/components/blog/BlogFooter';
import Hero from '@/src/components/blog/Hero';
import mdxComponents from '@/src/components/blog/mdxComponents';
import PostReadingLayout from '@/src/components/editorial/PostReadingLayout';
import ReadingContainer from '@/src/components/editorial/ReadingContainer';
import Footer from '@/src/components/Footer';
import JsonLd from '@/src/components/JsonLd';
import { getCategories, getPrimaryCategory, sortBlogsByDate } from '@/src/utils/blog-shared';
import { PERSON_ID, SITE_URL } from '@/src/utils/resume';

interface WritingProps {
	params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export async function generateStaticParams() {
	const posts = await getAllPosts();
	return posts.map((post) => ({
		slug: post.slug,
	}));
}

export async function generateMetadata({ params }: WritingProps): Promise<Metadata | undefined> {
	const { slug } = await params;
	const blog = await getPostBySlug(slug);

	if (!blog) {
		return;
	}

	const { frontMatter } = blog;
	const title = frontMatter.searchTitle ?? frontMatter.title;
	const description = frontMatter.searchDescription ?? frontMatter.description;
	const { cover } = frontMatter;
	const socialImage = cover ? { url: new URL(cover, SITE_URL).href, alt: title } : PROFILE_SOCIAL_IMAGE;

	return {
		title,
		description,
		creator: PROFILE.name,
		publisher: PROFILE.name,
		alternates: {
			canonical: postUrl(slug),
			types: {
				'text/markdown': postMarkdownUrl(slug),
			},
		},
		keywords: blog.frontMatter.keywords || blog.frontMatter.categories || [],
		openGraph: {
			type: 'article',
			description,
			title,
			locale: 'en_US',
			siteName: PROFILE.name,
			url: postUrl(slug),
			publishedTime: blog.frontMatter.publishedAt,
			modifiedTime: blog.frontMatter.updatedAt || blog.frontMatter.publishedAt,
			authors: [SITE_URL],
			section: getPrimaryCategory(blog.frontMatter) || 'Technology',
			tags: frontMatter.keywords ?? getCategories(frontMatter),
			images: [socialImage],
		},
		robots: {
			index: true,
			follow: true,
			googleBot: {
				index: true,
				follow: true,
				'max-video-preview': -1,
				'max-image-preview': 'large',
				'max-snippet': -1,
			},
		},
		twitter: {
			card: 'summary_large_image',
			site: '@okshubhh',
			creator: '@okshubhh',
			title,
			description,
			images: [socialImage.url],
		},
	};
}

export default async function WritingPage({ params }: WritingProps) {
	const { slug } = await params;
	const blog = await getPostBySlug(slug);
	const allPosts = await getAllPosts();

	if (!blog) {
		return notFound();
	}

	const { frontMatter, mdxSource } = blog;
	const url = postUrl(slug);
	const relatedPosts = sortBlogsByDate(allPosts)
		.filter((post) => post.slug !== slug)
		.slice(0, 3)
		.map((post) => ({
			slug: post.slug,
			title: post.frontMatter.title,
			description: post.frontMatter.description,
			publishedAt: post.frontMatter.publishedAt,
			readingTimeText: post.readingTime.text,
			category: getPrimaryCategory(post.frontMatter),
			categories: getCategories(post.frontMatter),
		}));

	const githubEditUrl = `https://github.com/Shubhdeep12/shubhdeepchhabra.in/blob/master/blog/${blog.slug}.mdx`;

	const blogPostingStructuredData = {
		'@context': 'https://schema.org',
		'@type': 'BlogPosting',
		'@id': url + '#article',
		inLanguage: 'en',
		headline: blog.frontMatter.title,
		about: frontMatter.faq?.map(({ question }) => ({ '@type': 'Question', name: question })),
		description: blog.frontMatter.description,
		image: frontMatter.cover ? new URL(frontMatter.cover, SITE_URL).href : undefined,
		datePublished: blog.frontMatter.publishedAt,
		dateModified: blog.frontMatter.updatedAt || blog.frontMatter.publishedAt,
		author: {
			'@type': 'Person',
			'@id': PERSON_ID,
			name: PROFILE.name,
			url: SITE_URL,
		},
		publisher: {
			'@type': 'Person',
			'@id': PERSON_ID,
			name: PROFILE.name,
			url: SITE_URL,
		},
		mainEntity: frontMatter.howToSteps?.length
			? {
					'@type': 'HowTo',
					name: frontMatter.title,
					step: frontMatter.howToSteps.map((text, index) => ({ '@type': 'HowToStep', position: index + 1, text })),
				}
			: undefined,
		mainEntityOfPage: {
			'@type': 'WebPage',
			'@id': url,
		},
		url,
		keywords: blog.frontMatter.keywords?.join(', ') || blog.frontMatter.categories?.join(', ') || '',
		articleSection: getPrimaryCategory(blog.frontMatter) || 'Technology',
	};

	return (
		<section className='flex flex-col items-start gap-4 laptop:gap-8'>
			<JsonLd data={blogPostingStructuredData} />
			<PostReadingLayout
				mdxMarkdown={mdxSource}
				githubEditUrl={githubEditUrl}
				shareTitle={blog.frontMatter.title}
				shareUrl={url}
			>
				<ReadingContainer>
					<Link href='/writings' className='post-back-link'>
						← Writings
					</Link>
					<Hero blog={blog} />
				</ReadingContainer>

				<article id='post-content' className='postContent w-full mb-2' aria-label={blog.frontMatter.title}>
					<MDXRemote
						source={mdxSource}
						options={{ mdxOptions: mdxOptions as NonNullable<MDXRemoteProps['options']>['mdxOptions'] }}
						components={mdxComponents}
					/>
				</article>

				<ReadingContainer>
					<BlogFooter blog={blog} relatedPosts={relatedPosts} />
				</ReadingContainer>
			</PostReadingLayout>
			<Footer />
		</section>
	);
}
