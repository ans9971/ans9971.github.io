// Site-wide settings. Edit this file to change the blog title, profile and links.

export const SITE = {
	title: 'ans9971.log',
	description: '배우고 만든 것을 기록하는 개발 블로그',
	lang: 'ko',
	locale: 'ko-KR',
	// Time zone used when formatting post dates.
	timeZone: 'Asia/Seoul',
} as const;

export interface ProfileLink {
	label: string;
	href: string;
	icon: 'github' | 'email' | 'link';
}

export interface Profile {
	name: string;
	bio: string;
	/** Image URL or a path under `public/` (e.g. `/images/me.png`). Set to `null` to show the initial instead. */
	avatar: string | null;
	links: ProfileLink[];
}

export const PROFILE: Profile = {
	name: 'ans9971',
	bio: '배우고 만든 것을 기록합니다.',
	avatar: 'https://github.com/ans9971.png?size=256',
	links: [
		{ label: 'GitHub', href: 'https://github.com/ans9971', icon: 'github' },
		{ label: 'Email', href: 'mailto:ans9971@naver.com', icon: 'email' },
	],
};

// localStorage key that remembers the visitor's light/dark choice.
export const THEME_STORAGE_KEY = 'theme';
