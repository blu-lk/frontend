import { Suspense } from 'react';
import type { Metadata } from 'next';
import { ClientMatchesView } from '@/components/match/ClientMatchesView';

export const metadata: Metadata = {
  title: 'Your Job on Blu Match',
  robots: { index: false, follow: false },
  // The address holds the private token, so other sites must never receive it.
  referrer: 'same-origin',
};

export default async function MatchRequestPage({ params }: { params: Promise<{ uuid: string }> }) {
  const { uuid } = await params;
  return (
    <div className="bg-blu-warm pb-16">
      <div className="blu-container pt-7 lg:pt-10">
        <Suspense fallback={<div className="min-h-[560px]" />}>
          <ClientMatchesView uuid={uuid} />
        </Suspense>
      </div>
    </div>
  );
}
