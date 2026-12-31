import Link from 'next/link';
import { getT } from '@/lib/i18n-server';
import { ArrowLeft, ArrowRight } from 'lucide-react';

export default async function NotFound() {
  const tx = await getT();
  return (
    <div className="flex min-h-[72vh] items-center justify-center bg-blu-warm px-6 py-24">
      <div className="mx-auto max-w-xl text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-blu-electric">
          {tx('404 Error')}
        </p>
        <h1 className="mt-4 font-display text-4xl font-semibold tracking-[-0.035em] text-blu-ink sm:text-5xl">
          {tx('This page could not be found.')}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-blu-inkSecondary">
          {tx('This profile, project, or page may have been unpublished, moved, or removed. Return to Blu or browse published skilled professionals across Sri Lanka.')}
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link href="/" className="blu-btn-dark">
            <ArrowLeft className="h-4 w-4" />{' '}{tx('Return Home')}
          </Link>
          <Link href="/professionals" className="blu-btn-primary">
            {tx('Discover Professionals')}{' '}<ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
