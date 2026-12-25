export type PreviewSlide = { src: string; alt: string };

const SCOPE = '.article-hero img, .markdown-body img';

export function slideSrc(img: HTMLImageElement) {
	return img.dataset.full || img.currentSrc || img.src;
}

export function collectSlides() {
	return [...document.querySelectorAll<HTMLImageElement>(SCOPE)].map((img) => ({
		src: slideSrc(img),
		alt: img.alt || '',
		el: img,
	}));
}

export function isPreviewTarget(img: HTMLImageElement | null): img is HTMLImageElement {
	return Boolean(img?.closest('.article-hero, .markdown-body'));
}
