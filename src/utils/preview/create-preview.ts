import {
	almostOne,
	clamp,
	distance,
	MAX_SCALE,
	MIN_SCALE,
	midpoint,
	touchPoint,
	transformStyle,
	wrapIndex,
	zoomToward,
} from './math';
import { isSwipeUpClose, isTap, swipeDirection, wheelZoomFactor } from './gestures';
import { collectSlides, isPreviewTarget, type PreviewSlide } from './slides';

type Options = {
	root: HTMLElement;
	image: HTMLImageElement;
};

export function createImagePreview({ root, image }: Options) {
	const slides: PreviewSlide[] = [];
	let index = 0;
	let scale = 1;
	let tx = 0;
	let ty = 0;
	let startX = 0;
	let startY = 0;
	let lastTx = 0;
	let lastTy = 0;
	let moved = false;
	let pointers = 0;
	let pinchStart = 0;
	let pinchScale = 1;
	let pinching = false;
	let open = false;

	function render() {
		image.style.transform = transformStyle(tx, ty, scale);
	}

	function resetTransform() {
		scale = 1;
		tx = 0;
		ty = 0;
		render();
	}

	function show(i: number) {
		index = wrapIndex(i, 0, slides.length);
		const slide = slides[index];
		if (!slide) {
			return;
		}
		image.src = slide.src;
		image.alt = slide.alt;
		resetTransform();
	}

	function lockScroll(lock: boolean) {
		document.documentElement.style.overflow = lock ? 'hidden' : '';
	}

	function close() {
		if (!open) {
			return;
		}
		open = false;
		root.hidden = true;
		lockScroll(false);
		image.removeAttribute('src');
		resetTransform();
	}

	function openAt(img: HTMLImageElement) {
		const next = collectSlides();
		slides.splice(0, slides.length, ...next.map(({ src, alt }) => ({ src, alt })));
		const start = next.findIndex((item) => item.el === img);
		open = true;
		root.hidden = false;
		lockScroll(true);
		show(start >= 0 ? start : 0);
	}

	function onDocClick(event: MouseEvent) {
		const img = event.target instanceof Element ? event.target.closest('img') : null;
		if (!isPreviewTarget(img)) {
			return;
		}
		event.preventDefault();
		event.stopPropagation();
		openAt(img);
	}

	function onPointerDown(event: PointerEvent) {
		if (!open) {
			return;
		}
		pointers += 1;
		moved = false;
		startX = event.clientX;
		startY = event.clientY;
		lastTx = tx;
		lastTy = ty;
		root.setPointerCapture(event.pointerId);
	}

	function onPointerMove(event: PointerEvent) {
		if (!open) {
			return;
		}
		const dx = event.clientX - startX;
		const dy = event.clientY - startY;
		if (Math.hypot(dx, dy) > 6) {
			moved = true;
		}

		if (pointers >= 2) {
			return;
		}

		if (!almostOne(scale)) {
			tx = lastTx + dx;
			ty = lastTy + dy;
			render();
			return;
		}

		image.style.transform = transformStyle(dx, dy, 1);
	}

	function onPointerUp(event: PointerEvent) {
		if (!open) {
			return;
		}
		pointers = Math.max(0, pointers - 1);
		const dx = event.clientX - startX;
		const dy = event.clientY - startY;

		if (pointers > 0) {
			return;
		}

		if (pinching) {
			pinching = false;
			pinchStart = 0;
			return;
		}

		if (isSwipeUpClose(dx, dy, scale)) {
			close();
			return;
		}

		const dir = swipeDirection(dx, dy, scale);
		if (dir !== 0 && slides.length > 1) {
			show(index + dir);
			return;
		}

		if (isTap(dx, dy) && !moved) {
			if (almostOne(scale)) {
				close();
			} else {
				resetTransform();
			}
			return;
		}

		if (almostOne(scale)) {
			resetTransform();
		}
	}

	function onTouchStart(event: TouchEvent) {
		if (!open || event.touches.length !== 2) {
			return;
		}
		event.preventDefault();
		pinching = true;
		const first = event.touches.item(0);
		const second = event.touches.item(1);
		if (!first || !second) {
			return;
		}
		const a = touchPoint(first);
		const b = touchPoint(second);
		pinchStart = distance(a, b);
		pinchScale = scale;
	}

	function onTouchMove(event: TouchEvent) {
		if (!open || event.touches.length !== 2 || pinchStart <= 0) {
			return;
		}
		event.preventDefault();
		const first = event.touches.item(0);
		const second = event.touches.item(1);
		if (!first || !second) {
			return;
		}
		const a = touchPoint(first);
		const b = touchPoint(second);
		const mid = midpoint(a, b);
		const next = clamp((distance(a, b) / pinchStart) * pinchScale, MIN_SCALE, MAX_SCALE);
		const rect = image.getBoundingClientRect();
		const zoomed = zoomToward(
			scale,
			tx,
			ty,
			next,
			mid.x,
			mid.y,
			rect.left + rect.width / 2,
			rect.top + rect.height / 2,
		);
		scale = zoomed.scale;
		tx = zoomed.tx;
		ty = zoomed.ty;
		if (almostOne(scale)) {
			tx = 0;
			ty = 0;
			scale = 1;
		}
		render();
	}

	function onWheel(event: WheelEvent) {
		if (!open) {
			return;
		}
		event.preventDefault();
		const next = clamp(scale * wheelZoomFactor(event.deltaY), MIN_SCALE, MAX_SCALE);
		if (next === scale) {
			return;
		}
		const rect = image.getBoundingClientRect();
		const zoomed = zoomToward(
			scale,
			tx,
			ty,
			next,
			event.clientX,
			event.clientY,
			rect.left + rect.width / 2,
			rect.top + rect.height / 2,
		);
		scale = zoomed.scale;
		tx = zoomed.tx;
		ty = zoomed.ty;
		if (almostOne(scale)) {
			resetTransform();
			return;
		}
		render();
	}

	function onKey(event: KeyboardEvent) {
		if (!open) {
			return;
		}
		if (event.key === 'Escape') {
			close();
		}
		if (event.key === 'ArrowRight') {
			show(index + 1);
		}
		if (event.key === 'ArrowLeft') {
			show(index - 1);
		}
	}

	root.addEventListener('pointerdown', onPointerDown);
	root.addEventListener('pointermove', onPointerMove);
	root.addEventListener('pointerup', onPointerUp);
	root.addEventListener('pointercancel', onPointerUp);
	root.addEventListener('touchstart', onTouchStart, { passive: false });
	root.addEventListener('touchmove', onTouchMove, { passive: false });
	root.addEventListener('wheel', onWheel, { passive: false });
	document.addEventListener('click', onDocClick, true);
	document.addEventListener('keydown', onKey);

	return { close };
}
