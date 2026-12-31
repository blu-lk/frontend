import { getT } from '@/lib/i18n-server';
export default async function GlobalLoading() {
  const tx = await getT();
  return (
    <div className="flex min-h-[65vh] items-center justify-center bg-white px-6">
      <div className="flex flex-col items-center gap-4">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-blu-border border-t-blu-electric" />
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-blu-inkMuted">
          {tx('Loading Blu')}
        </span>
      </div>
    </div>
  );
}
