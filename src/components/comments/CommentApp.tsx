import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { fetchComments, likeComment, postComment } from './api';
import { CommentCard } from './CommentCard';
import { CommentComposer } from './CommentComposer';
import { isAuthorNickname } from './format';
import { ProfileDialog } from './ProfileDialog';
import { loadLikedIds, loadVisitor, saveLikedIds } from './storage';
import type { CommentItem, CommentReply, ReplyTarget } from './types';
import './comments.css';

const PREVIEW_REPLIES = 2;

type Props = { slug: string };

function normalizeList(list: CommentItem[]): CommentItem[] {
	return list.map((item) => ({
		...item,
		replies: item.replies ?? [],
		expanded: false,
	}));
}

function patchById(
	list: CommentItem[],
	id: number,
	patch: (item: CommentReply) => CommentReply,
): CommentItem[] {
	return list.map((item) => {
		if (item.id === id) {
			return { ...item, ...patch(item) } as CommentItem;
		}
		return {
			...item,
			replies: item.replies.map((reply) => (reply.id === id ? patch(reply) : reply)),
		};
	});
}

export function CommentApp({ slug }: Props) {
	const [list, setList] = useState<CommentItem[]>([]);
	const [total, setTotal] = useState(0);
	const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
	const [message, setMessage] = useState('');
	const [replyTarget, setReplyTarget] = useState<ReplyTarget | null>(null);
	const [busy, setBusy] = useState(false);
	const [formError, setFormError] = useState('');
	const [profileOpen, setProfileOpen] = useState(false);
	const [visitorName, setVisitorName] = useState('');
	const [formEpoch, setFormEpoch] = useState(0);
	const [liked, setLiked] = useState<Set<number>>(() => new Set());
	const pendingContent = useRef('');

	const load = useCallback(async () => {
		setStatus('loading');
		setMessage('');
		try {
			const data = await fetchComments(slug);
			setList(normalizeList(data.list ?? []));
			setTotal(data.total ?? data.list?.length ?? 0);
			setStatus('ready');
		} catch (error) {
			setStatus('error');
			setMessage(error instanceof Error ? error.message : '加载失败');
		}
	}, [slug]);

	useEffect(() => {
		setLiked(loadLikedIds());
		setVisitorName(loadVisitor().nickname);
		void load();
	}, [load]);

	const persistLiked = (next: Set<number>) => {
		setLiked(next);
		saveLikedIds(next);
	};

	async function handleLike(id: number) {
		if (liked.has(id)) {
			return;
		}

		const previous = list;
		setList((cur) => patchById(cur, id, (item) => ({ ...item, likes: item.likes + 1 })));
		const nextLiked = new Set(liked);
		nextLiked.add(id);
		persistLiked(nextLiked);

		try {
			const result = await likeComment(id);
			if (!result.liked) {
				setList(previous);
			}
		} catch {
			setList(previous);
			const rollback = new Set(liked);
			rollback.delete(id);
			persistLiked(rollback);
		}
	}

	function openProfile(content = '') {
		pendingContent.current = content;
		setProfileOpen(true);
	}

	async function handleSubmit(payload: { content: string; adminToken: string }) {
		const visitor = loadVisitor();
		const nickname = visitor.nickname.trim();
		const content = payload.content.trim();
		if (!nickname) {
			openProfile(content);
			return false;
		}
		if (!content) {
			setFormError('内容不能为空');
			return false;
		}

		setBusy(true);
		setFormError('');
		const tempId = -Date.now();
		const now = new Date().toISOString().slice(0, 19).replace('T', ' ');
		const draft: CommentReply = {
			id: tempId,
			parent_id: replyTarget?.parentId ?? null,
			reply_to_name: replyTarget?.replyToName ?? null,
			nickname,
			avatar: '',
			content,
			is_author: isAuthorNickname(nickname) && payload.adminToken ? 1 : 0,
			ip_region: '',
			likes: 0,
			created_at: now,
			pending: true,
		};

		setList((cur) => {
			if (!replyTarget) {
				return [{ ...draft, replies: [], expanded: false }, ...cur];
			}
			return cur.map((item) =>
				item.id === replyTarget.parentId
					? { ...item, replies: [...item.replies, draft], expanded: true }
					: item,
			);
		});
		setTotal((n) => n + 1);

		try {
			const result = await postComment({
				slug,
				nickname,
				content,
				email: visitor.email.trim(),
				parent_id: replyTarget?.parentId ?? null,
				reply_to_name: replyTarget?.replyToName ?? null,
				admin_token:
					isAuthorNickname(nickname) && payload.adminToken.trim()
						? payload.adminToken.trim()
						: undefined,
			});

			setList((cur) => {
				if (!replyTarget) {
					return cur.map((item) =>
						item.id === tempId ? { ...item, id: result.id, pending: false } : item,
					);
				}
				return cur.map((item) =>
					item.id === replyTarget.parentId
						? {
								...item,
								replies: item.replies.map((reply) =>
									reply.id === tempId ? { ...reply, id: result.id, pending: false } : reply,
								),
							}
						: item,
				);
			});
			setReplyTarget(null);
			pendingContent.current = '';
			setFormEpoch((n) => n + 1);
			return true;
		} catch (error) {
			setList((cur) => {
				if (!replyTarget) {
					return cur.filter((item) => item.id !== tempId);
				}
				return cur.map((item) =>
					item.id === replyTarget.parentId
						? { ...item, replies: item.replies.filter((reply) => reply.id !== tempId) }
						: item,
				);
			});
			setTotal((n) => Math.max(0, n - 1));
			setFormError(error instanceof Error ? error.message : '发送失败');
			return false;
		} finally {
			setBusy(false);
		}
	}

	function handleProfileSaved() {
		const visitor = loadVisitor();
		setVisitorName(visitor.nickname);
		setProfileOpen(false);
		const pending = pendingContent.current.trim();
		if (pending) {
			void handleSubmit({ content: pending, adminToken: visitor.adminToken });
		}
	}

	function startReply(parentId: number, anchorId: number, name: string) {
		setFormError('');
		setReplyTarget({ parentId, anchorId, replyToName: name });
	}

	const heading = useMemo(() => (total ? `${total} 条评论` : '评论'), [total]);

	function renderComposer(target: ReplyTarget | null, compact: boolean) {
		return (
			<CommentComposer
				key={`${formEpoch}-${target?.anchorId ?? 'main'}`}
				replyTarget={target}
				busy={busy}
				error={compact ? formError : target ? '' : formError}
				compact={compact}
				onCancelReply={() => setReplyTarget(null)}
				onNeedProfile={openProfile}
				onSubmit={handleSubmit}
			/>
		);
	}

	return (
		<section className="cmt-wrap" data-pagefind-ignore="all">
			<div className="cmt-head">
				<h2 className="cmt-title">{heading}</h2>
				{visitorName ? (
					<button type="button" className="cmt-text-btn" onClick={() => openProfile()}>
						{visitorName} · 修改资料
					</button>
				) : (
					<button type="button" className="cmt-text-btn" onClick={() => openProfile()}>
						填写昵称
					</button>
				)}
			</div>
			{!replyTarget && renderComposer(null, false)}
			{status === 'loading' && <p className="cmt-hint">加载评论中…</p>}
			{status === 'error' && (
				<p className="cmt-error">
					{message}
					<button type="button" className="cmt-text-btn" onClick={() => void load()}>
						重试
					</button>
				</p>
			)}
			{status === 'ready' && list.length === 0 && <p className="cmt-hint">还没有评论，来坐沙发。</p>}
			<div className="cmt-list">
				{list.map((item) => {
					const hidden = item.expanded ? 0 : Math.max(0, item.replies.length - PREVIEW_REPLIES);
					const shown = item.expanded ? item.replies : item.replies.slice(0, PREVIEW_REPLIES);
					const replyHere = replyTarget?.anchorId === item.id;
					return (
						<div key={item.id} className="cmt-thread">
							<CommentCard
								item={item}
								liked={liked.has(item.id)}
								onReply={(name) => startReply(item.id, item.id, name)}
								onLike={() => void handleLike(item.id)}
							/>
							{replyHere && renderComposer(replyTarget, true)}
							{shown.length > 0 && (
								<div className="cmt-replies">
									{shown.map((reply) => (
										<div key={reply.id} className="cmt-reply-block">
											<CommentCard
												item={reply}
												nested
												liked={liked.has(reply.id)}
												onReply={(name) => startReply(item.id, reply.id, name)}
												onLike={() => void handleLike(reply.id)}
											/>
											{replyTarget?.anchorId === reply.id && renderComposer(replyTarget, true)}
										</div>
									))}
									{hidden > 0 && (
										<button
											type="button"
											className="cmt-expand"
											onClick={() =>
												setList((cur) =>
													cur.map((row) =>
														row.id === item.id ? { ...row, expanded: true } : row,
													),
												)
											}
										>
											展开 {hidden} 条回复
										</button>
									)}
								</div>
							)}
						</div>
					);
				})}
			</div>
			<ProfileDialog
				open={profileOpen}
				onClose={() => setProfileOpen(false)}
				onSaved={handleProfileSaved}
			/>
		</section>
	);
}
