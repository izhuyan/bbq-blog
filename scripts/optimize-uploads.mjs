import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';

export const UPLOADS_DIR = 'public/images/uploads';
export const CACHE_DIR = 'public/images/cache';
export const SIZES = [720, 1600];

const IMAGE_EXT = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif']);

async function walk(dir) {
	let entries = [];
	try {
		entries = await fs.readdir(dir, { withFileTypes: true });
	} catch {
		return [];
	}

	const files = [];
	for (const entry of entries) {
		const abs = path.join(dir, entry.name);
		if (entry.isDirectory()) {
			files.push(...(await walk(abs)));
		} else if (IMAGE_EXT.has(path.extname(entry.name).toLowerCase())) {
			files.push(abs);
		}
	}
	return files;
}

/** Original upload URL → `{ small: 720, large: 1600 }` cache URLs */
export function cachePublicUrls(src) {
	if (!src || src.startsWith('data:')) {
		return null;
	}

	let pathname = src.split('?')[0]?.split('#')[0] ?? src;
	pathname = pathname.replace(/^(https?:)?\/\/[^/]+/i, '');
	pathname = pathname.replace(/^\/bbq-blog(?=\/)/, '');
	pathname = pathname.replace(/\\/g, '/');
	if (!pathname.startsWith('/')) {
		pathname = `/${pathname}`;
	}

	const match = pathname.match(/\/images\/uploads\/(.+)$/);
	if (!match) {
		return null;
	}

	const rel = decodeURIComponent(match[1]).replace(/\.[^.]+$/, '');
	return {
		small: `/images/cache/${rel}-w720.webp`,
		large: `/images/cache/${rel}-w1600.webp`,
	};
}

export async function optimizeUploads() {
	const root = process.cwd();
	const srcDir = path.join(root, UPLOADS_DIR);
	const outDir = path.join(root, CACHE_DIR);
	await fs.mkdir(outDir, { recursive: true });

	const files = await walk(srcDir);
	await Promise.all(
		files.map(async (file) => {
			const rel = path.relative(srcDir, file);
			const parsed = path.parse(rel);
			const srcStat = await fs.stat(file);

			await Promise.all(
				SIZES.map(async (width) => {
					const outRel = path.join(parsed.dir, `${parsed.name}-w${width}.webp`);
					const outAbs = path.join(outDir, outRel);
					await fs.mkdir(path.dirname(outAbs), { recursive: true });

					try {
						const outStat = await fs.stat(outAbs);
						if (outStat.mtimeMs >= srcStat.mtimeMs) {
							return;
						}
					} catch {
						// generate missing cache
					}

					await sharp(file)
						.rotate()
						.resize({ width, withoutEnlargement: true })
						.webp({ quality: 80 })
						.toFile(outAbs);
				}),
			);
		}),
	);
}

const invoked = process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;
if (invoked) {
	await optimizeUploads();
}
