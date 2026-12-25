import path from 'node:path';
import { optimizeUploads } from '../../scripts/optimize-uploads.mjs';

export function uploadImageCache() {
	return {
		name: 'upload-image-cache',
		hooks: {
			'astro:config:setup': async () => {
				await optimizeUploads();
			},
			'astro:server:setup': ({ server }) => {
				const uploads = path.resolve('public/images/uploads');
				server.watcher.add(uploads);
				let timer;
				server.watcher.on('all', (_event, file) => {
					const normalized = String(file).replace(/\\/g, '/');
					if (!normalized.includes('/images/uploads/')) {
						return;
					}
					clearTimeout(timer);
					timer = setTimeout(() => {
						optimizeUploads().catch(() => undefined);
					}, 200);
				});
			},
		},
	};
}
