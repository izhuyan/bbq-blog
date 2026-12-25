export const MIN_SCALE = 1;
export const MAX_SCALE = 5;

export function clamp(value: number, min: number, max: number) {
	return Math.min(max, Math.max(min, value));
}

export function almostOne(scale: number) {
	return scale <= 1.02;
}

export type Point = { x: number; y: number };

export function distance(a: Point, b: Point) {
	return Math.hypot(b.x - a.x, b.y - a.y);
}

export function midpoint(a: Point, b: Point): Point {
	return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

export function touchPoint(touch: Touch): Point {
	return { x: touch.clientX, y: touch.clientY };
}

export function zoomToward(
	scale: number,
	tx: number,
	ty: number,
	nextScale: number,
	originX: number,
	originY: number,
	centerX: number,
	centerY: number,
) {
	const ox = originX - centerX;
	const oy = originY - centerY;
	const ratio = nextScale / scale;
	return {
		scale: nextScale,
		tx: tx + ox * (1 - ratio),
		ty: ty + oy * (1 - ratio),
	};
}

export function transformStyle(tx: number, ty: number, scale: number) {
	return `translate3d(${tx}px, ${ty}px, 0) scale(${scale})`;
}

export function wrapIndex(index: number, delta: number, length: number) {
	if (length <= 0) {
		return 0;
	}
	return (index + delta + length) % length;
}
