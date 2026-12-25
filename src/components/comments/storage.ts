const NICK_KEY = 'bbq-comment-nickname';
const EMAIL_KEY = 'bbq-comment-email';
const TOKEN_KEY = 'bbq-comment-admin-token';
const LIKES_KEY = 'bbq-comment-likes';

function read(key: string) {
	try {
		return localStorage.getItem(key) ?? '';
	} catch {
		return '';
	}
}

function write(key: string, value: string) {
	try {
		if (value) {
			localStorage.setItem(key, value);
		} else {
			localStorage.removeItem(key);
		}
	} catch {
		/* ignore quota / private mode */
	}
}

export function loadVisitor() {
	return {
		nickname: read(NICK_KEY),
		email: read(EMAIL_KEY),
		adminToken: read(TOKEN_KEY),
	};
}

export function saveVisitor(nickname: string, email: string, adminToken?: string) {
	write(NICK_KEY, nickname.trim());
	write(EMAIL_KEY, email.trim());
	if (adminToken !== undefined) {
		write(TOKEN_KEY, adminToken.trim());
	}
}

export function loadLikedIds(): Set<number> {
	try {
		const raw = localStorage.getItem(LIKES_KEY);
		const list = raw ? (JSON.parse(raw) as number[]) : [];
		return new Set(list.filter((id) => Number.isInteger(id)));
	} catch {
		return new Set();
	}
}

export function saveLikedIds(ids: Set<number>) {
	try {
		localStorage.setItem(LIKES_KEY, JSON.stringify([...ids]));
	} catch {
		/* ignore */
	}
}
