import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

function toPublicFile(url: string) {
	let pathname = url.split('?')[0] ?? url;
	pathname = pathname.replace(/^https?:\/\/[^/]+/i, '');

	const base = import.meta.env.BASE_URL.replace(/\/$/, '');
	if (base && pathname.startsWith(base)) {
		pathname = pathname.slice(base.length);
	}

	pathname = pathname.replace(/^\/bbq-blog/, '').replace(/^\//, '');
	return path.join(process.cwd(), 'public', pathname);
}

function publicUrl(relPosix: string) {
	const base = import.meta.env.BASE_URL.endsWith('/')
		? import.meta.env.BASE_URL
		: `${import.meta.env.BASE_URL}/`;
	return `${base}${relPosix.replace(/^\//, '')}`;
}

export async function optimizePublicImage(
	src: string,
	width: number,
	quality = 80,
): Promise<{ src: string; width: number; height: number } | null> {
	if (/^(https?:)?\/\//.test(src) || src.startsWith('data:')) {
		return null;
	}

	const input = toPublicFile(src);

	try {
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

		let exists = false;
		try {
			await fs.access(cached);
			exists = true;
		} catch {
			exists = false;
		}

		if (!exists) {
			await sharp(input)
				.rotate()
				.resize({ width, withoutEnlargement: true })
				.webp({ quality })
				.toFile(cached);
		}

		const meta = await sharp(cached).metadata();
		if (!meta.width || !meta.height) {
			return null;
		}

		if (import.meta.env.PROD) {
			const distFile = path.join(process.cwd(), 'dist', rel);
			await fs.mkdir(path.dirname(distFile), { recursive: true });
			await fs.copyFile(cached, distFile).catch(() => undefined);
		}

		return {
			src: publicUrl(rel),
			width: meta.width,
			height: meta.height,
		};
	} catch {
		return null;
	}
}
