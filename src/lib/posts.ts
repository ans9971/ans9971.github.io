import { type CollectionEntry, getCollection } from 'astro:content';
import { SITE } from '../config';

export type Post = CollectionEntry<'blog'>;

export interface TagRef {
	slug: string;
	label: string;
}

export interface TagInfo extends TagRef {
	count: number;
}

/** Published posts, newest first. Drafts are only included while running the dev server. */
export async function getPosts(): Promise<Post[]> {
	const posts = await getCollection('blog', ({ data }) => import.meta.env.DEV || !data.draft);
	return posts.sort(
		(a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf() || a.id.localeCompare(b.id),
	);
}

/** URL-safe form of a tag: lower-cased, with whitespace and URL-reserved characters collapsed to "-". */
export function tagSlug(tag: string): string {
	return tag
		.trim()
		.toLowerCase()
		.replace(/[\s/\\?#%&]+/g, '-')
		.replace(/^-+|-+$/g, '');
}

/** Tags of a post that yield a usable slug. Duplicates and tags made only of reserved characters are dropped. */
export function postTags(post: Post): TagRef[] {
	const seen = new Set<string>();
	const refs: TagRef[] = [];
	for (const label of post.data.tags) {
		const slug = tagSlug(label);
		if (slug === '' || seen.has(slug)) continue;
		seen.add(slug);
		refs.push({ slug, label });
	}
	return refs;
}

/** Every tag in use with its post count, most used first. */
export function collectTags(posts: Post[]): TagInfo[] {
	const tags = new Map<string, TagInfo>();
	for (const post of posts) {
		for (const { slug, label } of postTags(post)) {
			const existing = tags.get(slug);
			if (existing) {
				existing.count += 1;
			} else {
				tags.set(slug, { slug, label, count: 1 });
			}
		}
	}
	return [...tags.values()].sort(
		(a, b) => b.count - a.count || a.label.localeCompare(b.label, SITE.locale),
	);
}

export function postsByTag(posts: Post[], slug: string): Post[] {
	return posts.filter((post) => postTags(post).some((tag) => tag.slug === slug));
}

export function tagUrl(slug: string): string {
	return `/tags/${encodeURIComponent(slug)}/`;
}

export function postUrl(post: Post): string {
	return `/posts/${post.id.split('/').map(encodeURIComponent).join('/')}/`;
}

const dateFormatter = new Intl.DateTimeFormat(SITE.locale, {
	year: 'numeric',
	month: 'long',
	day: 'numeric',
	timeZone: SITE.timeZone,
});

export function formatDate(date: Date): string {
	return dateFormatter.format(date);
}

// Backdrops for cards whose post has no thumbnail. Kept dark enough for white text.
const COVER_GRADIENTS = [
	['#0ca678', '#1098ad'],
	['#4263eb', '#7048e8'],
	['#d9480f', '#e67700'],
	['#d6336c', '#ae3ec9'],
	['#1971c2', '#0c8599'],
	['#2f9e44', '#5c940d'],
] as const;

/** Picks a gradient from the seed so a post keeps the same cover across builds. */
export function coverGradient(seed: string): string {
	let hash = 0;
	for (const char of seed) {
		hash = (hash * 31 + (char.codePointAt(0) ?? 0)) >>> 0;
	}
	const [from, to] = COVER_GRADIENTS[hash % COVER_GRADIENTS.length] ?? COVER_GRADIENTS[0];
	return `linear-gradient(135deg, ${from}, ${to})`;
}
