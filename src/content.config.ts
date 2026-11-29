import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const blog = defineCollection({
	// Every Markdown file in `src/content/blog/` becomes a post; the file name is the URL slug.
	loader: glob({ base: './src/content/blog', pattern: '**/*.md' }),
	schema: z.object({
		title: z.string().trim().min(1),
		description: z.string().trim().min(1),
		pubDate: z.coerce.date(),
		updatedDate: z.coerce.date().optional(),
		tags: z.array(z.string().trim().min(1)).default([]),
		// Card/hero image: a file under `public/` ("/images/foo.png") or an absolute URL.
		thumbnail: z
			.string()
			.regex(
				/^(\/|https?:\/\/)/,
				'thumbnail must start with "/" (a file under public/) or be an http(s) URL',
			)
			.optional(),
		// Drafts show up in `npm run dev` but are left out of the production build.
		draft: z.boolean().default(false),
	}),
});

export const collections = { blog };
