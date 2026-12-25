import { SITE_AUTHOR } from '../../consts';

export function isAuthorNickname(nickname: string) {
	return nickname.trim().toLowerCase() === SITE_AUTHOR.toLowerCase();
}

export function avatarHue(name: string) {
	let hash = 0;
	for (const ch of name) {
		hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
	}
	return hash % 360;
}

export function avatarLetter(name: string) {
	const trimmed = name.trim();
	return trimmed ? trimmed[0]!.toUpperCase() : '?';
}

export function formatRelativeTime(value: string) {
	const date = new Date(value.includes('T') ? value : value.replace(' ', 'T'));
	if (Number.isNaN(date.getTime())) {
		return value;
	}

	const diff = Date.now() - date.getTime();
	if (diff < 60_000) {
		return '刚刚';
	}
	if (diff < 3_600_000) {
		return `${Math.floor(diff / 60_000)} 分钟前`;
	}
	if (diff < 86_400_000) {
		return `${Math.floor(diff / 3_600_000)} 小时前`;
	}
	if (diff < 7 * 86_400_000) {
		return `${Math.floor(diff / 86_400_000)} 天前`;
	}

	const y = date.getFullYear();
	const m = String(date.getMonth() + 1).padStart(2, '0');
	const d = String(date.getDate()).padStart(2, '0');
	return y === new Date().getFullYear() ? `${m}-${d}` : `${y}-${m}-${d}`;
}
