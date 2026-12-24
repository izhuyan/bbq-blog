import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { visit } from 'unist-util-visit';

async function resolveImagePath(url, markdownPath) {
	if (!url || /^(https?:)?\/\//.test(url) || url.startsWith('data:')) {
		return;
	}

	if (url.startsWith('/')) {
		const withoutBase = url.replace(/^\/bbq-blog/, '');
		return path.join(process.cwd(), 'public', withoutBase.replace(/^\//, ''));
	}

	if (!markdownPath) {
		return;
	}

	return path.resolve(path.dirname(markdownPath), url);
}

export function remarkLqip() {
	return async (tree, file) => {
		const markdownPath = file.path || file.history?.[0];
		const images = [];

		visit(tree, 'image', (node) => {
			images.push(node);
		});

		await Promise.all(
			images.map(async (node) => {
				const abs = await resolveImagePath(node.url ?? '', markdownPath);
				if (!abs) {
					return;
				}

				try {
					await fs.access(abs);
					const buf = await sharp(abs).resize(32).webp({ quality: 20 }).toBuffer();
					node.data ??= {};
					node.data.hProperties = {
						...node.data.hProperties,
						loading: 'lazy',
						decoding: 'async',
						'data-lqip': `data:image/webp;base64,${buf.toString('base64')}`,
					};
				} catch {
					// Remote or missing images skip the tiny placeholder.
				}
			}),
		);
	};
}
