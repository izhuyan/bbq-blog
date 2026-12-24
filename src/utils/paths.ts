/** Prefix an internal path with Astro's configured `base`. */
export function withBase(path: string): string {
	if (/^(https?:)?\/\//.test(path) || path.startsWith('#') || path.startsWith('mailto:')) {
		return path;
	}

	const base = import.meta.env.BASE_URL;
	const normalizedBase = base.endsWith('/') ? base : `${base}/`;

	if (path === '/' || path === '') {
		return normalizedBase;
	}

	const normalizedPath = path.startsWith('/') ? path.slice(1) : path;
	return `${normalizedBase}${normalizedPath}`;
}
