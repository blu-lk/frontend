import { resolveMediaUrl } from '@/lib/api';
import { BluMarkSvg } from '@/components/brand/BluLogo';

/** Dark enough for white letters. The same person always gets the same one. */
const COLORS = ['#19345F', '#3268C6', '#047857', '#2654A8', '#1A335D', '#4A5D7A', '#224175'];

export function PostAvatar({
  name,
  url,
  team = false,
  size = 'md',
}: {
  name: string;
  url?: string | null;
  /** The BLU team shows the official monogram. */
  team?: boolean;
  size?: 'sm' | 'md';
}) {
  const box = size === 'sm' ? 'h-8 w-8 text-[10px]' : 'h-11 w-11 text-sm';
  const dim = size === 'sm' ? 32 : 44;
  if (team) {
    return (
      <span
        aria-hidden="true"
        className={`${box} flex shrink-0 items-center justify-center rounded-full bg-blu-charcoal p-1.5`}
      >
        <BluMarkSvg theme="dark" className="h-full w-full" />
      </span>
    );
  }
  if (url) {
    return (
      <img
        src={resolveMediaUrl(url) || ''}
        alt=""
        width={dim}
        height={dim}
        loading="lazy"
        className={`${box} shrink-0 rounded-full object-cover`}
      />
    );
  }

  const words = name.trim().split(/\s+/);
  const initials = (words.length > 1 ? [words[0], words[words.length - 1]] : words)
    .map((word) => Array.from(word)[0] || '')
    .join('');
  const color =
    COLORS[
      Array.from(name).reduce((hash, letter) => (hash * 31 + letter.codePointAt(0)!) % 9973, 7) %
        COLORS.length
    ];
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
