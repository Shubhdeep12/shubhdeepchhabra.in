import type { Metadata } from 'next';
import { PROFILE, PROFILE_SOCIAL_IMAGE } from '@/lib/profile';
import { SITE_URL } from '@/src/utils/resume';

export function pageMetadata(
	path: string,
	title: string,
	description: string,
	types: Record<string, string> = {}
): Metadata {
	const url = SITE_URL + path;
	return {
		title,
		description,
		alternates: { canonical: url, types: { 'text/markdown': url + '.md', ...types } },
		openGraph: {
			type: 'website',
			url,
			title,
			description,
			locale: 'en_US',
			siteName: PROFILE.name,
			images: [PROFILE_SOCIAL_IMAGE],
		},
		twitter: {
			card: 'summary_large_image',
			site: '@okshubhh',
			creator: '@okshubhh',
			title,
			description,
			images: [PROFILE_SOCIAL_IMAGE],
		},
	};
}
