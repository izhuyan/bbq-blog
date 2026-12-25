import { COMMENT_API } from '../../consts';
import type { CommentsPayload } from './types';

async function parseError(res: Response) {
	try {
		const data = (await res.json()) as { error?: string };
		return data.error || `请求失败 (${res.status})`;
	} catch {
		return `请求失败 (${res.status})`;
	}
}

export async function fetchComments(slug: string): Promise<CommentsPayload> {
	const res = await fetch(`${COMMENT_API}/api/comments?slug=${encodeURIComponent(slug)}`);
	if (!res.ok) {
		throw new Error(await parseError(res));
	}
	return (await res.json()) as CommentsPayload;
}

export async function postComment(body: {
	slug: string;
	nickname: string;
	content: string;
	email?: string;
	parent_id?: number | null;
	reply_to_name?: string | null;
	admin_token?: string;
}): Promise<{ ok: boolean; id: number }> {
	const res = await fetch(`${COMMENT_API}/api/comments`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify(body),
	});
	if (!res.ok) {
		throw new Error(await parseError(res));
	}
	return (await res.json()) as { ok: boolean; id: number };
}

export async function likeComment(commentId: number): Promise<{ ok: boolean; liked: boolean }> {
	const res = await fetch(`${COMMENT_API}/api/comments/like`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ comment_id: commentId }),
	});
	if (!res.ok) {
		throw new Error(await parseError(res));
	}
	return (await res.json()) as { ok: boolean; liked: boolean };
}
