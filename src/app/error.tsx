'use client';

import { useEffect } from 'react';
import { RotateCw } from 'lucide-react';
import { useT } from '@/lib/i18n';

export default function PageError({ error }: { error: Error & { digest?: string } }) {
  const tx = useT();

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[72vh] items-center justify-center bg-blu-warm px-6 py-24">
      <div className="mx-auto max-w-xl text-center" role="alert">
        <h1 className="font-display text-4xl font-semibold tracking-[-0.035em] text-blu-ink sm:text-5xl">
          {tx('This page is taking a short break.')}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-blu-inkSecondary">
          {tx('Blu is busy right now. Please try again in a minute.')}
        </p>
        <button type="button" onClick={() => window.location.reload()} className="blu-btn-primary mt-8">
          <RotateCw className="h-4 w-4" aria-hidden="true" /> {tx('Try again')}
        </button>
      </div>
    </div>
  );
}
