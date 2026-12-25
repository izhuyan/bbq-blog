import fs from 'node:fs/promises';
import path from 'node:path';

const COUNT = 200;
const COVERS = [
	'/images/uploads/blog-placeholder-1.jpg',
	'/images/uploads/blog-placeholder-2.jpg',
	'/images/uploads/blog-placeholder-3.jpg',
	'/images/uploads/blog-placeholder-4.jpg',
	'/images/uploads/blog-placeholder-5.jpg',
];
const TAGS = ['生活', '技术', '测试', '性能'];

function pad(n) {
	return String(n).padStart(3, '0');
}

function dateFor(index) {
	const date = new Date(Date.UTC(2024, 0, 1));
	date.setUTCDate(date.getUTCDate() + index);
	return date.toISOString().slice(0, 10);
}

function body(kind, n, cover) {
	return `这是用于加载速度测试的${kind} **${n}**。

正文里放一张图，封面和内容都走 uploads 缓存。

![测试图 ${n}](${cover})

第二段用来撑开页面高度，方便观察图片懒加载和预取。重复内容不会进入生产环境，测完可以删掉 \`load-test-\` 开头的文件。
`;
}

async function writeCollection(folder, kind, extraFrontmatter) {
	const dir = path.join(process.cwd(), folder);
	await fs.mkdir(dir, { recursive: true });

	const existing = await fs.readdir(dir);
	await Promise.all(
		existing
			.filter((name) => name.startsWith('load-test-'))
			.map((name) => fs.unlink(path.join(dir, name))),
	);

	for (let i = 1; i <= COUNT; i++) {
		const n = pad(i);
		const cover = COVERS[(i - 1) % COVERS.length];
		const pubDate = dateFor(i);
		const title = `${kind}性能测试 ${n}`;
		const extra = extraFrontmatter(i, cover);
		const file = path.join(dir, `load-test-${n}.md`);
		await fs.writeFile(
			file,
			`---
title: ${title}
description: ${kind}加载测试条目 ${n}
pubDate: ${pubDate}
heroImage: ${cover}
${extra}---

${body(kind, n, cover)}`,
		);
	}
}

await writeCollection('src/content/blog', '文章', (i) => {
	const tag = TAGS[(i - 1) % TAGS.length];
	return `tags:\n  - ${tag}\n  - 压测\n`;
});

await writeCollection('src/content/pages', '页面', () => '');

console.log(`generated ${COUNT} blog posts and ${COUNT} pages`);
