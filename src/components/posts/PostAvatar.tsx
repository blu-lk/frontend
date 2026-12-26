import { resolveMediaUrl } from '@/lib/api';

export function PostAvatar({
  name,
  url,
  size = 'md',
}: {
  name: string;
  url?: string | null;
  size?: 'sm' | 'md';
}) {
  const box = size === 'sm' ? 'h-8 w-8 text-[10px]' : 'h-11 w-11 text-xs';
  return url ? (
    <img src={resolveMediaUrl(url) || ''} alt="" className={`${box} shrink-0 rounded-full object-cover`} />
  ) : (
    <span
      aria-hidden="true"
      className={`${box} flex shrink-0 items-center justify-center rounded-full bg-[#111318] font-bold text-white`}
    >
      {Array.from(name).slice(0, 2).join('').toUpperCase()}
    </span>
  );
}
