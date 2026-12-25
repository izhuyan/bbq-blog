import { visit } from 'unist-util-visit';
import { cachePublicUrls } from '../../scripts/optimize-uploads.mjs';

export function remarkLqip() {
	return async (tree) => {
		visit(tree, 'image', (node) => {
			const cached = cachePublicUrls(node.url ?? '');
			if (!cached) {
				return;
			}

			node.url = cached.small;
			node.data ??= {};
			node.data.hProperties = {
				...node.data.hProperties,
				class: ['progressive-img', node.data.hProperties?.class].flat().filter(Boolean).join(' '),
				loading: 'lazy',
				decoding: 'async',
				'data-full': cached.large,
			};
		});
	};
}
