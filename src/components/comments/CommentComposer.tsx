import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { loadVisitor } from './storage';
import type { ReplyTarget } from './types';

type Props = {
	replyTarget: ReplyTarget | null;
	busy: boolean;
	error: string;
	compact?: boolean;
	onCancelReply?: () => void;
	onNeedProfile: (content: string) => void;
	onSubmit: (payload: { content: string; adminToken: string }) => Promise<boolean>;
};

export function CommentComposer({
	replyTarget,
	busy,
	error,
	compact = false,
	onCancelReply,
	onNeedProfile,
	onSubmit,
}: Props) {
	const [content, setContent] = useState('');
	const inputRef = useRef<HTMLInputElement>(null);

	useEffect(() => {
		if (compact) {
			inputRef.current?.focus();
		}
	}, [compact, replyTarget?.anchorId]);

	async function send() {
		const text = content.trim();
		if (!text) {
			return;
		}
		const visitor = loadVisitor();
		if (!visitor.nickname.trim()) {
			onNeedProfile(text);
			return;
		}
		const ok = await onSubmit({ content: text, adminToken: visitor.adminToken });
		if (ok) {
			setContent('');
		}
	}

	function handleSubmit(event: FormEvent) {
		event.preventDefault();
		void send();
	}

	function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
		if (event.key === 'Enter' && !event.shiftKey) {
			event.preventDefault();
			void send();
		}
	}

	return (
		<form className={`cmt-composer${compact ? ' is-compact' : ''}`} onSubmit={handleSubmit}>
			{replyTarget && (
				<div className="cmt-reply-bar">
					<span>回复 @{replyTarget.replyToName}</span>
					<button type="button" className="cmt-text-btn" onClick={onCancelReply} aria-label="取消回复">
						×
					</button>
				</div>
			)}
			<div className="cmt-bar">
				<input
					ref={inputRef}
					className="cmt-input"
					value={content}
					maxLength={1000}
					placeholder={replyTarget ? `回复 @${replyTarget.replyToName}` : '说点什么…'}
					onChange={(event) => setContent(event.target.value)}
					onKeyDown={handleKeyDown}
				/>
				<button type="submit" className="cmt-submit" disabled={busy || !content.trim()}>
					{busy ? '发送中' : replyTarget ? '回复' : '发送'}
				</button>
			</div>
			{error && <p className="cmt-error">{error}</p>}
		</form>
	);
}
