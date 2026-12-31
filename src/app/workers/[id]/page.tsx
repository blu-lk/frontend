import Link from 'next/link';
import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { apiFetch } from '@/lib/api';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Legacy Worker Profile',
  robots: { index: false, follow: false },
};

export default async function LegacyWorkerRedirectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  if (/^\d+$/.test(id)) {
    let destination: string | null = null;
    try {
      const res = await apiFetch<{ opted_in?: boolean; slug?: string }>(
        `/api/v1/legacy/workers/${id}`,
        { token: null, cache: 'no-store' }
      );
      if (res.opted_in && res.slug) {
        destination = `/in/${res.slug}`;
      }
    } catch {
      // Fall through cleanly when not opted in (410) so no private data is exposed.
    }
    if (destination) redirect(destination);
  }

  return (
    <div className="bg-blu-warm py-20">
      <div className="blu-container max-w-xl">
        <div className="rounded-3xl border border-blu-border bg-white p-8 sm:p-10">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blu-electric">
            Privacy Protected
          </p>
          <h1 className="mt-3 font-display text-2xl font-bold text-blu-ink">
            This legacy profile is not publicly listed.
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-blu-inkSecondary">
            To respect professional privacy, Blu does not automatically publish historical
            marketplace worker profiles. Professionals choose when to opt in and publish their new
            Blu Profile.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/professionals" className="blu-btn-primary">
              Browse Opted-In Professionals
            </Link>
            <Link href="/sign-in" className="blu-btn-outline">
              Sign In to Opt In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
