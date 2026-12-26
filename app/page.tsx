import { Metadata } from 'next';
import type { ComponentType } from 'react';
import { SOCIAL_LINKS } from '@/lib/social';
import AnimatePage from '@/src/components/AnimatePage';
import WindowLight from '@/src/components/home/effects/window/WindowLight';
import Intro from '@/src/components/home/Intro';
import JsonLd from '@/src/components/JsonLd';
import { PROFILE } from '@/src/lib/profile';
import { PERSON_ID, SITE_URL } from '@/src/utils/resume';

export const metadata: Metadata = {
	alternates: {
		canonical: SITE_URL,
		types: {
			'text/markdown': `${SITE_URL}/index.md`,
			'application/rss+xml': PROFILE.links.rss,
		},
	},
};

const profileStructuredData = {
	'@context': 'https://schema.org',
	'@graph': [
		{
			'@type': 'WebSite',
			'@id': `${SITE_URL}/#website`,
			name: PROFILE.name,
			url: SITE_URL,
			publisher: { '@id': PERSON_ID },
		},
		{
			'@type': 'ProfilePage',
			'@id': SITE_URL + '/#profile',
			url: SITE_URL,
			name: PROFILE.title,
			isPartOf: { '@id': SITE_URL + '/#website' },
			mainEntity: { '@id': PERSON_ID },
		},
		{
			'@type': 'Person',
			'@id': PERSON_ID,
			name: PROFILE.name,
			url: SITE_URL,
			email: `mailto:${PROFILE.email}`,
			jobTitle: PROFILE.role,
			sameAs: Object.values(SOCIAL_LINKS),
		},
	],
};

const effects = new Map<string, ComponentType>([['window', WindowLight]]);
const HomeEffect = effects.get(process.env.HOME_EFFECT ?? 'window');

const Home = () => {
	return (
		<>
			<JsonLd data={profileStructuredData} />
			<AnimatePage>
				<section className='home-page'>
					<Intro />
				</section>
			</AnimatePage>
			{HomeEffect && <HomeEffect />}
		</>
	);
};

export default Home;
