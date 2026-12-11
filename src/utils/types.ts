import readingTime from 'reading-time';

export type SkillProp = {
	id: string;
	title: string;
	bgColor: string;
	borderColor: string;
	wIcon: number;
	hIcon: number;
	position?: string;
};

export type SocialProps = {
	key: string;
	icon: string;
	className: string;
	action?: string;
};

export type IconProps = {
	width?: number;
	height?: number;
	color?: string;
	className?: string;
	filled?: boolean;
};

export interface QuestionAnswer {
	question: string;
	answer: string;
}

export interface FrontMatter {
	searchTitle?: string;
	searchDescription?: string;
	title: string;
	publishedAt: string;
	updatedAt?: string;
	description: string;
	cover?: string;
	category?: string;
	categories?: string[];
	color?: string;
	keywords?: string[];
	tldr?: string;
	faq?: QuestionAnswer[];
	howToSteps?: string[];
}

export interface Blog {
	slug: string;
	frontMatter: FrontMatter;
	readingTime: ReturnType<typeof readingTime>;
	mdxSource: any;
}
