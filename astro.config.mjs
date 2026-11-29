// @ts-check
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
	// User site (<username>.github.io) is served from the domain root, so no `base` is needed.
	site: 'https://ans9971.github.io',
	markdown: {
		shikiConfig: {
			// Both themes are emitted; global.css switches between them with the page theme.
			themes: {
				light: 'github-light',
				dark: 'github-dark',
			},
		},
	},
});
