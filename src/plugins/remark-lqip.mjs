import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { visit } from 'unist-util-visit';

async function resolveImagePath(url, markdownPath) {
	if (!url || /^(https?:)?\/\//.test(url) || url.startsWith('data:')) {
		return;
	}

	if (url.startsWith('/')) {
		const withoutBase = url.replace(/^\/bbq-blog/, '').replace(/^\//, '');
		return path.join(process.cwd(), 'public', withoutBase);
	}

	if (!markdownPath) {
		return;
	}

	return path.resolve(path.dirname(markdownPath), url);
}

async function writeWebp(input, width, quality) {
	const stat = await fs.stat(input);
	const hash = crypto
		.createHash('md5')
		.update(`${input}:${stat.mtimeMs}:${stat.size}:${width}:${quality}`)
		.digest('hex')
		.slice(0, 10);
	const name = `${path.parse(input).name}-w${width}-${hash}.webp`;
	const rel = `.image-cache/${name}`;
	const cached = path.join(process.cwd(), 'public', rel);
	await fs.mkdir(path.dirname(cached), { recursive: true });
	try {
		await fs.access(cached);
	} catch {
		await sharp(input)
			.rotate()
			.resize({ width, withoutEnlargement: true })
			.webp({ quality })
			.toFile(cached);
	}
	return `/${rel}`;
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
					const [tinyUrl, displayUrl, largeUrl] = await Promise.all([
						writeWebp(abs, 32, 20),
						writeWebp(abs, 960, 78),
						writeWebp(abs, 1600, 82),
					]);
					node.url = tinyUrl;
					node.data ??= {};
					node.data.hProperties = {
						...node.data.hProperties,
						class: ['progressive-img', node.data.hProperties?.class]
							.flat()
							.filter(Boolean)
							.join(' '),
						loading: 'lazy',
						decoding: 'async',
						'data-lqip': tinyUrl,
						'data-full': displayUrl,
						'data-original': largeUrl,
					};
				} catch {
					// Remote or missing images skip the tiny placeholder.
				}
			}),
		);
	};
}
