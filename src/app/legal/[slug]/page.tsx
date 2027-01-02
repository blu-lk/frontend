import { cache } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getLocale, getT } from '@/lib/i18n-server';
import { apiFetch, orMissing } from '@/lib/api';

export const dynamic = 'force-dynamic';

const validSlugs = ['privacy-policy', 'terms', 'refund-policy', 'help-support', 'data-deletion'];

interface LegalPageData {
  title: string;
  content: string;
  /** Language the content is actually written in; English when no translation is published. */
  locale?: string;
}

const loadPage = cache(
  (slug: string): Promise<LegalPageData | null> =>
    orMissing(apiFetch<LegalPageData>(`/api/web/pages/${slug}`, { token: null, revalidate: 60 }))
);

const TITLES: Record<string, string> = {
  'privacy-policy': 'Privacy Policy',
  terms: 'Terms and Conditions',
  'refund-policy': 'Refund Policy',
  'help-support': 'Help and Support',
  'data-deletion': 'Delete Your Data',
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  if (!validSlugs.includes(slug)) return {};
  const title = TITLES[slug];
  const published = Boolean((await loadPage(slug))?.content?.trim());
  return {
    title,
    description: `${title} for Blu Sri Lanka, operated by Blu Innovations (Private) Limited.`,
    alternates: { canonical: `/legal/${slug}` },
    ...(published ? {} : { robots: { index: false, follow: false } }),
  };
}

export default async function LegalPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const tx = await getT();
  const locale = await getLocale();
  const { slug } = await params;
  if (!validSlugs.includes(slug)) notFound();

  const page = await loadPage(slug);

  if (!page?.content?.trim()) {
    return (
      <main className="blu-container max-w-2xl py-16">
        <h1 className="text-3xl font-bold">{page?.title || tx('Policy unavailable')}</h1>
        <p className="mt-4">{tx('This document is currently unavailable. Please contact us before sharing any personal information.')}{' '}
          <a className="text-blu-electric underline" href="mailto:support@blu.lk">support@blu.lk</a>
        </p>
      </main>
    );
  }

  return (
    <div className="blu-container max-w-4xl py-12">
      <span className="text-xs font-bold uppercase tracking-widest text-blu-action">
        {tx('Legal & Policies')}
      </span>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-blu-ink sm:text-4xl">
        {page?.title || slug.replace(/-/g, ' ')}
      </h1>
      {locale !== 'en' && page.locale !== locale && (
        <p className="mt-4 text-sm text-blu-inkSecondary">
          {tx('This document is currently available in English only.')}
        </p>
      )}
      <div
        lang={page.locale || 'en'}
        className="blu-card mt-8 space-y-4 p-8 text-sm leading-7 text-blu-inkSecondary"
      >
        <div dangerouslySetInnerHTML={{ __html: page.content }} />
      </div>
    </div>
  );
}
