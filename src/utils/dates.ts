const WEEKDAYS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

function pad(value: number) {
	return String(value).padStart(2, '0');
}

function isDateOnly(date: Date) {
	return date.getUTCHours() === 0 && date.getUTCMinutes() === 0 && date.getUTCSeconds() === 0;
}

export function formatPostMeta(date: Date) {
	if (isDateOnly(date)) {
		const local = new Date(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
		return {
			time: '',
			day: `${local.getFullYear()}年${pad(local.getMonth() + 1)}月${pad(local.getDate())}日`,
			weekday: WEEKDAYS[local.getDay()],
		};
	}

	return {
		time: `${pad(date.getHours())}:${pad(date.getMinutes())}`,
		day: `${date.getFullYear()}年${pad(date.getMonth() + 1)}月${pad(date.getDate())}日`,
		weekday: WEEKDAYS[date.getDay()],
	};
}

export function formatDateTime(date: Date) {
	const { time, day, weekday } = formatPostMeta(date);
	return time ? `${time} · ${day} · ${weekday}` : `${day} · ${weekday}`;
}
