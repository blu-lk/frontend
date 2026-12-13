import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex min-h-[72vh] items-center justify-center bg-[#F7F6F2] px-6 py-24">
      <div className="mx-auto max-w-xl text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#0055FF]">
          404 Error
        </p>
        <h1 className="mt-4 font-display text-4xl font-semibold tracking-[-0.035em] text-[#111318] sm:text-5xl">
          This page could not be found.
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[#525866]">
          The link may have moved or expired. Return to the Blu homepage or browse our verified
          service catalogue across Sri Lanka.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link href="/" className="blu-btn-dark">
            <ArrowLeft className="h-4 w-4" /> Return Home
          </Link>
          <Link href="/services" className="blu-btn-primary">
            Find a Service <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
