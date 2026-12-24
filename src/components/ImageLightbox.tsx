import { useEffect, useState } from 'react';
import Lightbox from 'yet-another-react-lightbox';
import Zoom from 'yet-another-react-lightbox/plugins/zoom';
import 'yet-another-react-lightbox/styles.css';

type Slide = { src: string; alt?: string };

function imageSrc(img: HTMLImageElement) {
	return img.dataset.original || img.dataset.full || img.currentSrc || img.src;
}

function collectImages() {
	return [...document.querySelectorAll<HTMLImageElement>('.article-hero img, .markdown-body img')];
}

export default function ImageLightbox() {
	const [open, setOpen] = useState(false);
	const [index, setIndex] = useState(0);
	const [slides, setSlides] = useState<Slide[]>([]);

	useEffect(() => {
		const onClick = (event: MouseEvent) => {
			const target = event.target;
			if (!(target instanceof Element)) {
				return;
			}

			const img = target.closest('img');
			if (!img?.closest('.article-hero, .markdown-body')) {
				return;
			}

			event.preventDefault();
			event.stopPropagation();

			const images = collectImages();
			const nextSlides = images.map((item) => ({
				src: imageSrc(item),
				alt: item.alt || undefined,
			}));
			const nextIndex = Math.max(0, images.indexOf(img));

			setSlides(nextSlides);
			setIndex(nextIndex);
			setOpen(true);
		};

		document.addEventListener('click', onClick, true);
		return () => document.removeEventListener('click', onClick, true);
	}, []);

	return (
		<Lightbox
			open={open}
			close={() => setOpen(false)}
			index={index}
			slides={slides}
			plugins={[Zoom]}
			controller={{ closeOnBackdropClick: true }}
			carousel={{ finite: slides.length <= 1 }}
			animation={{ fade: 250, swipe: 250 }}
			styles={{ container: { backgroundColor: 'rgba(0, 0, 0, 0.92)' } }}
		/>
	);
}
