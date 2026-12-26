import Link from 'next/link';
import { getT } from '@/lib/i18n-server';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ArrowLeft } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { BluCardView } from '@/components/pro/BluCardView';
import type { BluCardPayload } from '@/types/pro';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>;
}): Promise<Metadata> {
  const { username } = await params;
  return {
    title: `Blu Card · ${username}`,
    alternates: { canonical: `/in/${username}` },
    robots: { index: false, follow: true },
  };
}

export default async function IntegratedBluCardPage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const tx = await getT();
  const { username } = await params;

  let card: BluCardPayload | null = null;
  try {
    const res = await apiFetch<{ card?: BluCardPayload }>(
      `/api/v1/professionals/${encodeURIComponent(username)}/card`,
      { token: null, cache: 'no-store' }
    );
    card = res.card ?? null;
  } catch {
    card = null;
  }

  if (!card) {
    notFound();
  }

  return (
    <main className="flex flex-1 flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-xl space-y-5">
        <div className="flex items-center justify-between">
          <Link
            href={`/in/${card.slug}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#D2D2D7] bg-white px-3.5 py-2 text-xs font-semibold text-[#111318] transition hover:border-[#111318]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {tx('Back to Profile')}
          </Link>
          <Link href="/" className="flex items-center gap-2">
            <img src="/images/blu-logo.png" alt={tx('Blu')} className="h-7 w-7 rounded-full" />
            <span className="font-display text-base font-bold text-[#111318]">{tx('Blu')}</span>
          </Link>
        </div>

        <h1 className="sr-only">{tx('Blu Digital Professional Card for {0}', [card.name])}</h1>

        <BluCardView card={card} />
      </div>
    </main>
  );
}
