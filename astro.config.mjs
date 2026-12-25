// @ts-check

import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import pagefind from 'astro-pagefind';
import { defineConfig } from 'astro/config';
import { uploadImageCache } from './src/integrations/upload-image-cache.mjs';
import { rehypeUploadImages } from './src/plugins/rehype-upload-images.mjs';
import { remarkLqip } from './src/plugins/remark-lqip.mjs';

// https://astro.build/config
export default defineConfig({
	site: 'https://logtaptap.com',
	base: '/',
	trailingSlash: 'never',
	compressHTML: true,
	build: {
		format: 'file',
		inlineStylesheets: 'always',
	},
	prefetch: {
		prefetchAll: true,
		defaultStrategy: 'viewport',
	},
	vite: {
		server: {
			proxy: {
				'/api/comments': {
					target: 'https://comment.logtaptap.com',
					changeOrigin: true,
					secure: true,
				},
			},
		},
	},
	integrations: [
		uploadImageCache(),
		mdx({
			remarkPlugins: [remarkLqip],
			rehypePlugins: [rehypeUploadImages],
		}),
		react(),
		sitemap(),
		pagefind(),
	],
	markdown: {
		remarkPlugins: [remarkLqip],
		rehypePlugins: [rehypeUploadImages],
	},
});
