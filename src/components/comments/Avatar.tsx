import { avatarHue, avatarLetter } from './format';

type Props = {
	name: string;
	src?: string;
	size: 'lg' | 'sm';
};

export function Avatar({ name, src, size }: Props) {
	if (src) {
		return <img className={`cmt-avatar cmt-avatar-${size}`} src={src} alt="" />;
	}

	const letter = avatarLetter(name);
	const hue = avatarHue(name);
	return (
		<span
			className={`cmt-avatar cmt-avatar-${size} cmt-avatar-fallback`}
			style={{ background: `hsl(${hue} 32% 38%)` }}
			aria-hidden="true"
		>
			{letter}
		</span>
	);
}
