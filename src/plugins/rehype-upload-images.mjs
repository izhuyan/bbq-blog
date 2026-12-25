import { visit } from 'unist-util-visit';
import { cachePublicUrls } from '../../scripts/optimize-uploads.mjs';

export function rehypeUploadImages() {
	return (tree) => {
		visit(tree, 'element', (node) => {
			if (node.tagName !== 'img') {
				return;
			}

			const cached = cachePublicUrls(String(node.properties?.src ?? ''));
			if (!cached) {
				return;
			}

			node.properties.src = cached.small;
			node.properties['data-full'] = cached.large;
			node.properties.loading = node.properties.loading ?? 'lazy';
			node.properties.decoding = 'async';

			const className = node.properties.className;
			const classes = Array.isArray(className) ? className : className ? [String(className)] : [];
			if (!classes.includes('progressive-img')) {
				classes.push('progressive-img');
			}
			node.properties.className = classes;
		});
	};
}
