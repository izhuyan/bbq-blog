// @ts-check

import mdx from '@astrojs/mdx';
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
	vite: {
		build: {
			minify: 'esbuild',
			cssMinify: true,
		},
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
		pagefind(),
	],
	markdown: {
		remarkPlugins: [remarkLqip],
		rehypePlugins: [rehypeUploadImages],
	},
});
