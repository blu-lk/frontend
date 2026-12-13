import { notFound } from 'next/navigation';
import { apiFetch } from '@/lib/api';

export const dynamic = 'force-dynamic';

const validSlugs = ['privacy-policy', 'terms', 'refund-policy', 'help-support', 'data-deletion'];

export default async function LegalPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!validSlugs.includes(slug)) notFound();

  let page: { title: string; content: string } | null = null;
  try {
    page = await apiFetch<{ title: string; content: string }>(`/api/web/pages/${slug}`, {
      token: null,
      cache: 'no-store',
    });
  } catch {
    page = null;
  }

  return (
    <div className="blu-container max-w-4xl py-12">
      <span className="text-xs font-bold uppercase tracking-widest text-blu-action">
        Legal & Policies
      </span>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-blu-ink sm:text-4xl">
        {page?.title || slug.replace(/-/g, ' ')}
      </h1>
      <div className="blu-card mt-8 p-8 text-sm leading-7 text-blu-graphite space-y-4">
        {page?.content ? (
          <div dangerouslySetInnerHTML={{ __html: page.content }} />
        ) : (
          <p className="text-blu-muted">
            Policy content is managed from your Blu Admin Panel under Settings.
          </p>
        )}
      </div>
    </div>
  );
}
