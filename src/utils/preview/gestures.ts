const TAP_MOVE = 10;
const SWIPE_X = 56;
const SWIPE_Y = 72;

export function isTap(dx: number, dy: number) {
	return Math.hypot(dx, dy) < TAP_MOVE;
}

/** Scale ~1 时上滑关闭 */
export function isSwipeUpClose(dx: number, dy: number, scale: number) {
	return scale <= 1.02 && dy < -SWIPE_Y && Math.abs(dy) > Math.abs(dx) * 1.15;
}

/** Scale ~1 时左右滑切图：-1 上一张，1 下一张 */
export function swipeDirection(dx: number, dy: number, scale: number): -1 | 0 | 1 {
	if (scale > 1.02 || Math.abs(dx) < SWIPE_X || Math.abs(dx) <= Math.abs(dy) * 1.1) {
		return 0;
	}
	return dx > 0 ? -1 : 1;
}

export function wheelZoomFactor(deltaY: number) {
	return deltaY > 0 ? 0.9 : 1.1;
}
