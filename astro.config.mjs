// @ts-check

import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';
import { uploadImageCache } from './src/integrations/upload-image-cache.mjs';
import { rehypeUploadImages } from './src/plugins/rehype-upload-images.mjs';
import { remarkLqip } from './src/plugins/remark-lqip.mjs';

// https://astro.build/config
export default defineConfig({
	site: 'https://logtaptap.com',
	base: '/',
	trailingSlash: 'never',
	build: {
		format: 'file',
		inlineStylesheets: 'always',
	},
	prefetch: {
		prefetchAll: true,
		defaultStrategy: 'viewport',
	},
	integrations: [
		uploadImageCache(),
		mdx({
			remarkPlugins: [remarkLqip],
			rehypePlugins: [rehypeUploadImages],
		}),
		sitemap(),
		react(),
	],
	markdown: {
		remarkPlugins: [remarkLqip],
		rehypePlugins: [rehypeUploadImages],
	},
});
