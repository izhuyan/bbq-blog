export type CommentReply = {
	id: number;
	parent_id: number | null;
	reply_to_name: string | null;
	nickname: string;
	avatar: string;
	content: string;
	is_author: number;
	ip_region: string;
	likes: number;
	created_at: string;
	pending?: boolean;
};

export type CommentItem = CommentReply & {
	replies: CommentReply[];
	expanded?: boolean;
};

export type CommentsPayload = {
	total: number;
	list: CommentItem[];
};

export type ReplyTarget = {
	parentId: number;
	anchorId: number;
	replyToName: string;
};
