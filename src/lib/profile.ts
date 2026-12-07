import { RESUME, SITE_URL } from '@/src/utils/resume';

export const PROFILE = {
	name: RESUME.name,
	role: RESUME.label,
	location: RESUME.location.label,
	title: `${RESUME.name} | Product Engineer`,
	tagline:
		'I build and experiment with web and AI systems, focusing on frontend, LLMs, and developer tools. Currently obsessed with DevTools.',
	summary:
		'Shubhdeep Chhabra builds web products and developer tools with React and TypeScript, works on AI agents, and has contributed to Resend and Sentry.',
	description:
		'Shubhdeep Chhabra builds React and TypeScript products and agentic apps. Email him about full-time roles, freelance projects, open source or sponsorship.',
	email: RESUME.email,
	links: {
		website: SITE_URL,
		github: 'https://github.com/Shubhdeep12',
		linkedin: 'https://www.linkedin.com/in/shubhdeepchhabra/',
		x: 'https://x.com/okshubhh',
		rss: `${SITE_URL}/feed.xml`,
	},
};

export const PROFILE_SOCIAL_IMAGE = {
	url: `${SITE_URL}/assets/shubhdeep-og.png`,
	alt: PROFILE.name,
	width: 1200,
	height: 474,
};

export const COLLABORATION = {
	summary:
		'Shubhdeep is open to full-time product engineering roles, freelance work and sponsored open-source contributions. Email him about React, TypeScript, developer tools, agentic apps, workflows or LLM evaluations. For data or model training work, describe the product you want to build together.',
	workUrl: `${SITE_URL}/resume#open-source`,
	sponsorUrl: 'https://github.com/sponsors/Shubhdeep12',
	contributions: [
		{ title: 'Added tests and reorganized the Resend MCP server', url: 'https://github.com/resend/resend-mcp/pull/53' },
		{
			title: 'Improved the responsive telemetry view in Sentry Spotlight',
			url: 'https://github.com/getsentry/spotlight/pull/1262',
		},
	],
	examples: [
		{
			topic: 'Full-time opportunity',
			subject: 'Full-time product engineer for a developer tools team',
			body: 'Hi Shubhdeep, your work on the Resend MCP server caught my eye. We’re hiring a full-time product engineer for a remote team building TypeScript developer tools. Would you be open to discussing the role?',
		},
		{
			topic: 'Open-source contribution',
			subject: 'Open-source help testing an MCP server',
			body: 'Hi Shubhdeep, I maintain an open-source MCP server. Our tools work locally, but we need better integration tests before the next release. Could I send you the repository and the issue?',
		},
		{
			topic: 'Freelance engineering',
			subject: 'Freelance help with a slow React dashboard',
			body: 'Hi Shubhdeep, our React dashboard takes several seconds to load for larger accounts. We’re looking for freelance help profiling it and shipping a fix. Could we discuss scope and availability?',
		},
		{
			topic: 'Sponsorship and funding',
			subject: 'Sponsoring your open-source work',
			body: 'Hi Shubhdeep, our team uses Resend and saw your contributions to its MCP server. We’d like to sponsor some of your open-source time. Is there a milestone we could help fund?',
		},
		{
			topic: 'AI project collaboration',
			subject: 'Building an evaluation workflow for a support agent',
			body: 'Hi Shubhdeep, we’re building a support agent and want to measure when it gives the wrong answer. Could you help turn our reviewed conversations into an evaluation dataset and build a workflow to compare model versions before release?',
		},
	],
};

export const PROFILE_FAQ = [
	{ question: 'What opportunities is Shubhdeep Chhabra open to?', answer: COLLABORATION.summary },
	{ question: 'What engineering work has Shubhdeep shipped?', answer: PROFILE.summary },
	{
		question: 'How can I contact or sponsor Shubhdeep?',
		answer: `Email ${PROFILE.email} with the role, repository or project goal. For sponsorship, use GitHub Sponsors or email a proposed milestone and budget.`,
	},
];
