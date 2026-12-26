import { resolveMediaUrl } from '@/lib/api';

/** Dark enough for white letters. The same person always gets the same one. */
const COLORS = ['#1D4ED8', '#0F766E', '#9A3412', '#6D28D9', '#BE185D', '#3F6212', '#334155'];

export function PostAvatar({
  name,
  url,
  team = false,
  size = 'md',
}: {
  name: string;
  url?: string | null;
  /** The Blu team shows the logo. */
  team?: boolean;
  size?: 'sm' | 'md';
}) {
  const box = size === 'sm' ? 'h-8 w-8 text-[10px]' : 'h-11 w-11 text-sm';
  if (team) return <img src="/images/blu-logo.png" alt="" className={`${box} shrink-0 rounded-full object-contain`} />;
  if (url) return <img src={resolveMediaUrl(url) || ''} alt="" className={`${box} shrink-0 rounded-full object-cover`} />;

  const words = name.trim().split(/\s+/);
  const initials = (words.length > 1 ? [words[0], words[words.length - 1]] : words).map((word) => Array.from(word)[0] || '').join('');
  const color = COLORS[Array.from(name).reduce((hash, letter) => (hash * 31 + letter.codePointAt(0)!) % 9973, 7) % COLORS.length];
  return (
    <span
      aria-hidden="true"
      style={{ backgroundColor: color }}
      className={`${box} flex shrink-0 items-center justify-center rounded-full font-bold text-white`}
    >
      {initials.toUpperCase()}
    </span>
  );
}
