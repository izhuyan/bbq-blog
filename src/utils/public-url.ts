/** Resolve a CMS/public path against the site `base`. */
export function resolvePublicSrc(path: string) {
	if (/^(https?:)?\/\//.test(path) || path.startsWith('data:')) {
		return path;
	}

	const base = import.meta.env.BASE_URL;
	const normalizedBase = base.endsWith('/') ? base : `${base}/`;

	if (path.startsWith(normalizedBase) || path.startsWith(base.replace(/\/$/, '') + '/')) {
		return path;
	}

	if (path.startsWith('/')) {
		return `${normalizedBase}${path.slice(1)}`;
	}

	return path;
}
