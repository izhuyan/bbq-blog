import { useEffect, useId, useState } from 'react';
import { isAuthorNickname } from './format';
import { loadVisitor, saveVisitor } from './storage';

type Props = {
	open: boolean;
	onClose: () => void;
	onSaved: () => void;
};

export function ProfileDialog({ open, onClose, onSaved }: Props) {
	const saved = loadVisitor();
	const [nickname, setNickname] = useState(saved.nickname);
	const [email, setEmail] = useState(saved.email);
	const [adminToken, setAdminToken] = useState(saved.adminToken);
	const nickId = useId();
	const emailId = useId();
	const showAdmin = isAuthorNickname(nickname);

	useEffect(() => {
		if (open) {
			const next = loadVisitor();
			setNickname(next.nickname);
			setEmail(next.email);
			setAdminToken(next.adminToken);
		}
	}, [open]);

	if (!open) {
		return null;
	}

	return (
		<div className="cmt-modal" role="dialog" aria-modal="true" aria-labelledby={nickId}>
			<button type="button" className="cmt-modal-backdrop" aria-label="关闭" onClick={onClose} />
			<div className="cmt-modal-card">
				<h3>填写评论资料</h3>
				<p>第一次评论需要昵称；邮箱选填，用于站长联系，不会公开展示。</p>
				<form
					onSubmit={(event) => {
						event.preventDefault();
						const name = nickname.trim();
						if (!name) {
							return;
						}
						saveVisitor(name, email, showAdmin ? adminToken : undefined);
						onSaved();
					}}
				>
					<label htmlFor={nickId}>
						昵称
						<input
							id={nickId}
							value={nickname}
							maxLength={24}
							required
							autoComplete="nickname"
							placeholder="怎么称呼你"
							onChange={(event) => setNickname(event.target.value)}
						/>
					</label>
					<label htmlFor={emailId}>
						邮箱（选填）
						<input
							id={emailId}
							type="email"
							value={email}
							maxLength={64}
							autoComplete="email"
							placeholder="不会公开展示"
							onChange={(event) => setEmail(event.target.value)}
						/>
					</label>
					{showAdmin && (
						<label>
							博主暗号
							<input
								type="password"
								value={adminToken}
								autoComplete="off"
								placeholder="匹配后显示作者标识"
								onChange={(event) => setAdminToken(event.target.value)}
							/>
						</label>
					)}
					<div className="cmt-modal-actions">
						<button type="button" className="cmt-text-btn" onClick={onClose}>
							取消
						</button>
						<button type="submit" className="cmt-submit">
							保存
						</button>
					</div>
				</form>
			</div>
		</div>
	);
}
