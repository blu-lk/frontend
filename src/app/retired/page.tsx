import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Marketplace Booking Retired',
  robots: { index: false, follow: false },
};

export default function RetiredMarketplacePage() {
  return (
    <div className="bg-blu-warm py-20 lg:py-28">
      <div className="blu-container max-w-2xl">
        <div className="rounded-3xl border border-blu-border bg-white p-8 sm:p-12">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blu-electric">
            Platform Update
          </p>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-[-0.03em] text-blu-ink sm:text-4xl">
            Blu home-services booking is paused.
          </h1>
          <p className="mt-4 text-[15px] leading-relaxed text-blu-inkSecondary">
            Blu has evolved into a dedicated professional network, portfolio, and career identity
            platform for Sri Lanka&apos;s skilled tradespeople, technicians, and employers.
            Historical customer and worker records remain safely preserved inside account settings.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/professionals" className="blu-btn-primary">
              Discover Professionals
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/tools" className="blu-btn-outline">
              Open Trade Toolkit
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
