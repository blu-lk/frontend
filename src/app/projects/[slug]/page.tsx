import { cache } from 'react';
import Link from 'next/link';
import { getT } from '@/lib/i18n-server';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ArrowLeft, BadgeCheck, Calendar, MapPin, Wrench } from 'lucide-react';
import { apiFetch, orMissing, resolveMediaUrl } from '@/lib/api';
import { BeforeAfterSlider } from '@/components/pro/BeforeAfterSlider';
import { JsonLd } from '@/components/seo/JsonLd';
import type { PortfolioProjectItem } from '@/types/pro';

export const dynamic = 'force-dynamic';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://blu.lk').replace(/\/$/, '');

const loadProject = cache(async (slug: string): Promise<PortfolioProjectItem | null> => {
  const res = await orMissing(
    apiFetch<{ project?: PortfolioProjectItem }>(`/api/v1/projects/${encodeURIComponent(slug)}`, {
      token: null,
      cache: 'no-store',
    })
  );
  return res?.project ?? null;
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await loadProject(slug);
  if (!project) return { title: 'Project Not Found', robots: { index: false, follow: false } };
  const projTitle = `${project.title}${project.professional ? ` by ${project.professional.name}` : ''}`;
  const projDesc =
    project.description?.slice(0, 155) ||
    `${project.title} completed in ${project.district || 'Sri Lanka'} on BLU.`;
  const leadImage =
    resolveMediaUrl(project.after_media?.url || project.cover_url || project.media[0]?.url) ||
    undefined;

  return {
    robots: { index: Boolean(project.is_indexable), follow: Boolean(project.is_indexable) },
    title: projTitle,
    description: projDesc,
    alternates: { canonical: `/projects/${project.slug}` },
    openGraph: {
      type: 'article',
      url: `${SITE_URL}/projects/${project.slug}`,
      title: `${projTitle} | BLU Portfolio`,
      description: projDesc,
      images: leadImage ? [{ url: leadImage, alt: project.title }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: `${projTitle} | BLU Portfolio`,
      description: projDesc,
      images: leadImage ? [leadImage] : undefined,
    },
  };
}

export default async function PublicPortfolioProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const tx = await getT();
  const { slug } = await params;
  const project = await loadProject(slug);
  if (!project) notFound();

  const galleryPhotos = project.media.filter((m) => m.role !== 'before' && m.role !== 'after');
  const projectUrl = `${SITE_URL}/projects/${project.slug}`;
  const projectImages = [
    project.after_media?.url,
    project.cover_url,
    ...project.media.map((m) => m.url),
  ]
    .map((u) => (u ? resolveMediaUrl(u) : null))
    .filter((u): u is string => Boolean(u));

  const projectJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CreativeWork',
        '@id': `${projectUrl}#project`,
        name: project.title,
        description: project.description || `${project.title} completed in ${project.district || 'Sri Lanka'}.`,
        url: projectUrl,
        image: projectImages.length > 0 ? Array.from(new Set(projectImages)).slice(0, 6) : undefined,
        dateCreated: project.completed_year ? String(project.completed_year) : undefined,
        keywords: [...project.skills_used, ...project.tools_materials].join(', ') || undefined,
        contentLocation: project.district
          ? { '@type': 'Place', name: `${project.district}, Sri Lanka` }
          : { '@type': 'Country', name: 'Sri Lanka' },
        creator: project.professional
          ? {
              '@type': 'Person',
              name: project.professional.name,
              url: `${SITE_URL}/in/${project.professional.slug}`,
            }
          : undefined,
        isPartOf: { '@id': `${SITE_URL}/#website` },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'Professionals', item: `${SITE_URL}/professionals` },
          ...(project.professional
            ? [
                {
                  '@type': 'ListItem',
                  position: 3,
                  name: project.professional.name,
                  item: `${SITE_URL}/in/${project.professional.slug}`,
                },
                { '@type': 'ListItem', position: 4, name: project.title, item: projectUrl },
              ]
            : [{ '@type': 'ListItem', position: 3, name: project.title, item: projectUrl }]),
        ],
      },
    ],
  };

  return (
    <div className="bg-blu-warm py-10 lg:py-16">
      {project.is_indexable && <JsonLd data={projectJsonLd} />}
      <div className="blu-container max-w-4xl space-y-6">
        {project.professional && (
          <Link
            href={`/in/${project.professional.slug}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blu-inkSecondary hover:text-blu-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {tx("Back to {0}'s profile", [project.professional.name])}
          </Link>
        )}

        <article className="rounded-3xl border border-blu-border bg-white p-6 sm:p-10">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-blu-electric">
            {project.trade_category && <span>{project.trade_category.name}</span>}
            {project.has_before_after && (
              <span className="rounded-full bg-blu-electric/10 px-2.5 py-0.5">{tx('Before & After')}</span>
            )}
          </div>

          <h1 className="mt-2 font-display text-2xl font-bold tracking-[-0.03em] text-blu-ink sm:text-4xl">
            {project.title}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-blu-inkSecondary">
            {project.district && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" />
                {tx('{0}, Sri Lanka', [project.district])}
              </span>
            )}
            {project.completed_year && (
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                {tx('Completed {0}', [project.completed_year])}
              </span>
            )}
          </div>

          {/* Interactive Before & After Comparison */}
          {project.has_before_after && project.before_media?.url && project.after_media?.url && (
            <div className="mt-7">
              <BeforeAfterSlider
                beforeUrl={resolveMediaUrl(project.before_media.url) || ''}
                afterUrl={resolveMediaUrl(project.after_media.url) || ''}
                title={project.title}
              />
            </div>
          )}

          {/* Gallery Images */}
          {galleryPhotos.length > 0 && (
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {galleryPhotos.map((m) => (
                <figure
                  key={m.id}
                  className="overflow-hidden rounded-2xl border border-blu-border bg-blu-warm"
                >
                  {m.url && (
                    <img
                      src={resolveMediaUrl(m.url) || ''}
                      alt={m.caption || project.title}
                      className="aspect-[16/10] w-full object-cover"
                    />
                  )}
                  {m.caption && (
                    <figcaption className="px-3.5 py-2 text-xs text-blu-inkSecondary">
                      {m.caption}
                    </figcaption>
                  )}
                </figure>
              ))}
            </div>
          )}

          {project.description && (
            <div className="mt-7 border-t border-blu-border pt-6">
              <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-blu-inkSecondary">
                {tx('Project Scope & Craftsmanship')}
              </h2>
              <p className="mt-2.5 whitespace-pre-line text-[15px] leading-[1.75] text-blu-charcoal3">
                {project.description}
              </p>
            </div>
          )}

          {(project.tools_materials.length > 0 || project.skills_used.length > 0) && (
            <div className="mt-6 grid gap-5 border-t border-blu-border pt-6 sm:grid-cols-2">
              {project.tools_materials.length > 0 && (
                <div>
                  <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blu-inkSecondary">
                    <Wrench className="h-3.5 w-3.5" />
                    {tx('Materials & Tools')}
                  </h3>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {project.tools_materials.map((t) => (
                      <span
                        key={t}
                        className="rounded-lg bg-blu-warm px-2.5 py-1 text-xs font-medium text-blu-ink"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {project.skills_used.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-blu-inkSecondary">
                    {tx('Skills Demonstrated')}
                  </h3>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {project.skills_used.map((s) => (
                      <span
                        key={s}
                        className="rounded-full bg-blu-electric/10 px-3 py-1 text-xs font-semibold text-blu-electric"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Author Attribution Band */}
          {project.professional && (
            <div className="mt-8 flex flex-col justify-between gap-4 rounded-2xl bg-blu-charcoal p-5 text-white sm:flex-row sm:items-center">
              <div className="flex items-center gap-3.5">
                {project.professional.avatar_url ? (
                  <img
                    src={resolveMediaUrl(project.professional.avatar_url) || ''}
                    alt={project.professional.name}
                    className="h-12 w-12 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blu-electric font-display text-sm font-bold text-white">
                    {project.professional.name.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-display text-base font-bold">
                      {project.professional.name}
                    </span>
                    {project.professional.verification?.identity_verified && (
                      <BadgeCheck className="h-4 w-4 text-[#3B82F6]" />
                    )}
                  </div>
                  <p className="text-xs text-blu-darkMuted">
                    {project.professional.headline || project.professional.district}
                  </p>
                </div>
              </div>
              <Link
                href={`/in/${project.professional.slug}`}
                className="inline-flex items-center justify-center rounded-full bg-white px-4 py-2 text-xs font-semibold text-blu-ink transition hover:bg-blu-electric hover:text-white"
              >
                {tx('View Full Profile')}
              </Link>
            </div>
          )}
        </article>
      </div>
    </div>
  );
}
