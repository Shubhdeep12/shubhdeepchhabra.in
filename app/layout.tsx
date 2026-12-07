import { DM_Mono, DM_Sans, Literata } from 'next/font/google';
import MainContent from '@/src/components/MainContent';
import './globals.css';
import { GoogleAnalytics } from '@next/third-parties/google';
import { Analytics } from '@vercel/analytics/react';
import { Metadata } from 'next';
import { ThemeProvider } from 'next-themes';
import { type PropsWithChildren } from 'react';
import WebMcpTools from '@/src/components/agents/WebMcpTools';
import ReadingDock from '@/src/components/ReadingDock';
import { readingModeInitScript } from '@/src/hooks/useReadingMode';
import { PROFILE, PROFILE_SOCIAL_IMAGE } from '@/src/lib/profile';
import { Providers } from '@/src/providers';
import { SITE_URL } from '@/src/utils/resume';

const dmSans = DM_Sans({
	subsets: ['latin'],
	variable: '--font-dm-sans',
});

const dmMono = DM_Mono({
	weight: ['400'],
	subsets: ['latin'],
	variable: '--font-dm-mono',
});

// Reading mode typeface — designed for long-form screen reading.
const literata = Literata({
	subsets: ['latin'],
	style: ['normal', 'italic'],
	variable: '--font-literata',
	display: 'swap',
});

export const metadata: Metadata = {
	metadataBase: new URL(SITE_URL),
	title: PROFILE.title,
	description: PROFILE.description,
	applicationName: PROFILE.name,
	authors: [{ name: PROFILE.name, url: SITE_URL }],
	referrer: 'origin',
	creator: PROFILE.name,
	publisher: PROFILE.name,
	verification: {
		google: 'zzOxnT2OK-VXnky4seVyjN8t_pbqaA1hA1RT8LJ1osY',
	},
	openGraph: {
		type: 'website',
		description: PROFILE.description,
		title: PROFILE.title,
		locale: 'en_US',
		siteName: PROFILE.name,
		url: SITE_URL,
		images: [PROFILE_SOCIAL_IMAGE],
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
		images: [PROFILE_SOCIAL_IMAGE.url],
	},
	icons: {
		icon: '/favicon.ico',
		shortcut: '/favicon.ico',
		apple: '/apple-touch-icon.png',
		other: {
			rel: 'apple-touch-icon-precomposed',
			url: '/apple-touch-icon.png',
		},
	},
	other: {
		preconnect: 'https://fonts.googleapis.com',
		'dns-prefetch': 'https://www.googletagmanager.com',
	},
};

export default function RootLayout({ children }: PropsWithChildren) {
	return (
		<html lang='en' suppressHydrationWarning>
			<head>
				{/* WebMCP origin trial (Chrome). Token from https://developer.chrome.com/origintrials */}
				{process.env.WEBMCP_ORIGIN_TRIAL_TOKEN ? (
					<meta httpEquiv='origin-trial' content={process.env.WEBMCP_ORIGIN_TRIAL_TOKEN} />
				) : null}
				<script dangerouslySetInnerHTML={{ __html: readingModeInitScript }} />
			</head>
			<body
				className={`${dmSans.variable} ${dmMono.variable} ${literata.variable} min-h-screen`}
				suppressHydrationWarning
			>
				<ThemeProvider attribute='class' defaultTheme='system' enableSystem>
					<Providers>
						<ReadingDock />
						<WebMcpTools />
						<MainContent>{children}</MainContent>
						{/* For fetch-only crawlers and agents that don't run JavaScript. */}
						<noscript>
							<nav aria-label='Machine-readable versions'>
								<a href='/llms.txt'>llms.txt</a> · <a href='/index.md'>Markdown</a> ·{' '}
								<a href='/llms-full.txt'>Full text</a> · <a href='/api/mcp'>MCP server</a>
							</nav>
						</noscript>
						<Analytics />
						{process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS || process.env.GOOGLE_ANALYTICS ? (
							<GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS || process.env.GOOGLE_ANALYTICS || ''} />
						) : null}
					</Providers>
				</ThemeProvider>
			</body>
		</html>
	);
}
