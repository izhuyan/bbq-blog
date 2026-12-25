import { Avatar } from './Avatar';
import { formatRelativeTime } from './format';
import type { CommentReply } from './types';

type Props = {
	item: CommentReply;
	nested?: boolean;
	liked: boolean;
	onReply: (name: string) => void;
	onLike: () => void;
};

export function CommentCard({ item, nested = false, liked, onReply, onLike }: Props) {
	return (
		<article className={`cmt-card${nested ? ' is-nested' : ''}${item.pending ? ' is-pending' : ''}`}>
			<Avatar name={item.nickname} src={item.avatar} size={nested ? 'sm' : 'lg'} />
			<div className="cmt-main">
				<div className="cmt-name-row">
					<span className="cmt-name">{item.nickname}</span>
					{item.is_author === 1 && <span className="cmt-author">作者</span>}
				</div>
				<p className="cmt-body">
					{nested && item.reply_to_name ? (
						<>
							<span className="cmt-reply-to">回复 @{item.reply_to_name}</span>
							{' '}
						</>
					) : null}
					{item.content}
				</p>
				<div className="cmt-meta">
					<span>{formatRelativeTime(item.created_at)}</span>
					{item.ip_region ? <span>{item.ip_region}</span> : null}
					{item.pending ? (
						<span>发送中</span>
					) : (
						<button type="button" className="cmt-text-btn" onClick={() => onReply(item.nickname)}>
							回复
						</button>
					)}
				</div>
			</div>
			<button
				type="button"
				className={`cmt-like${liked ? ' is-on' : ''}`}
				onClick={onLike}
				disabled={item.pending}
				aria-label="点赞"
			>
				<svg viewBox="0 0 24 24" aria-hidden="true">
					<path d="M12 21s-6.7-4.35-9.33-8.2C.8 10.2 1.1 6.9 3.4 5.2 5.3 3.8 7.9 4.1 9.4 5.7L12 8.4l2.6-2.7c1.5-1.6 4.1-1.9 6-0.5 2.3 1.7 2.6 5 0.73 7.6C18.7 16.65 12 21 12 21z" />
				</svg>
				<span>{item.likes}</span>
			</button>
		</article>
	);
}
