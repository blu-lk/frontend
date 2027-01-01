import { cache } from 'react';
import Link from 'next/link';
import { getT } from '@/lib/i18n-server';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import {
  ArrowLeft,
  Award,
  BadgeCheck,
  Briefcase,
  Building2,
  CheckCircle2,
  ExternalLink,
  GraduationCap,
  Info,
  MapPin,
  MessageSquareQuote,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { apiFetch, orMissing, resolveMediaUrl } from '@/lib/api';
import { BeforeAfterSlider } from '@/components/pro/BeforeAfterSlider';
import { ProfileInteractiveActions } from '@/components/pro/ProfileInteractiveActions';
import { ProfileQuickQrCard } from '@/components/pro/ProfileQuickQrCard';
import { ProfileNetworkActions } from '@/components/network/ProfileNetworkActions';
import { Badge } from '@/components/ui/Badge';
import { JsonLd } from '@/components/seo/JsonLd';
import { PostFeed } from '@/components/posts/PostFeed';
import { WorkerDisclaimer } from '@/components/legal/WorkerDisclaimer';
import type { ProfessionalProfileDetail, WorkPostPage } from '@/types/pro';

export const dynamic = 'force-dynamic';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://blu.lk').replace(/\/$/, '');

const loadPublicProfile = cache(async (username: string): Promise<ProfessionalProfileDetail | null> => {
  const res = await orMissing(
    apiFetch<{ profile?: ProfessionalProfileDetail }>(`/api/v1/professionals/${encodeURIComponent(username)}`, {
      token: null,
      cache: 'no-store',
    })
  );
  return res?.profile ?? null;
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>;
}): Promise<Metadata> {
  const { username } = await params;
  const profile = await loadPublicProfile(username);
  if (!profile) {
    return { title: 'Profile Not Found', robots: { index: false, follow: false } };
  }

  const title = `${profile.name}${profile.primary_category ? ` · ${profile.primary_category.name}` : ''}`;
  const description =
    profile.headline ||
    profile.bio?.slice(0, 155) ||
    `${profile.name} on Blu Sri Lanka (${profile.district || 'Sri Lanka'}).`;

  return {
    title,
    description,
    keywords: [
      profile.name,
      profile.primary_category?.name || 'Skilled Technician',
      profile.district ? `${profile.district} Sri Lanka` : 'Sri Lanka',
      ...profile.skills.slice(0, 6).map((s) => s.name),
      'Blu Sri Lanka',
    ],
    alternates: { canonical: `/in/${profile.slug}` },
    robots: profile.is_indexable
      ? { index: true, follow: true }
      : { index: false, follow: false },
    openGraph: {
      type: 'profile',
      url: `${SITE_URL}/in/${profile.slug}`,
      title: `${title} | BLU`,
      description,
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | BLU`,
      description,
    },
  };
}

export default async function PublicProfessionalProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const tx = await getT();
  const { username } = await params;
  const profile = await loadPublicProfile(username);

  if (!profile) {
    notFound();
  }

  const posts = await apiFetch<WorkPostPage>(`/api/v1/professionals/${profile.slug}/posts`, {
    token: null,
    cache: 'no-store',
  }).catch(() => null);

  const canonicalUrl = `${SITE_URL}/in/${profile.slug}`;
  const avatarSrc = profile.avatar_url ? resolveMediaUrl(profile.avatar_url) : null;
  const coverSrc = profile.cover_url ? resolveMediaUrl(profile.cover_url) : null;
  const highestNvq =
    profile.qualifications
      .map((q) => q.nvq_level)
      .filter((lvl): lvl is string => Boolean(lvl))
      .sort()
      .pop() || null;

  const verifiedCredentials = profile.qualifications
    .filter((q) => q.verification_status === 'verified')
    .map((q) => ({
      '@type': 'EducationalOccupationalCredential',
      name: q.nvq_level ? `${q.title} (NVQ ${q.nvq_level})` : q.title,
      credentialCategory: q.qualification_type,
      recognizedBy: { '@type': 'Organization', name: q.issuer },
    }));

  const verifiedCurrentEmployer = profile.experiences.find(
    (e) => e.is_current && e.affiliation_status === 'verified'
  );

  const personJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ProfilePage',
        '@id': `${canonicalUrl}#profilepage`,
        url: canonicalUrl,
        name: `${profile.name} | BLU Sri Lanka`,
        isPartOf: { '@id': `${SITE_URL}/#website` },
        mainEntity: {
          '@type': 'Person',
          '@id': `${canonicalUrl}#person`,
          name: profile.name,
          url: canonicalUrl,
          jobTitle: profile.headline || profile.primary_category?.name || 'Skilled Professional',
          description: profile.bio || profile.headline,
          image: avatarSrc || undefined,
          address: profile.district
            ? {
                '@type': 'PostalAddress',
                addressLocality: profile.sub_location || profile.district,
                addressRegion: profile.district,
                addressCountry: 'LK',
              }
            : undefined,
          areaServed: profile.district
            ? { '@type': 'AdministrativeArea', name: `${profile.district}, Sri Lanka` }
            : { '@type': 'Country', name: 'Sri Lanka' },
          knowsAbout: profile.skills.map((s) => s.name),
          knowsLanguage: profile.languages.length > 0 ? profile.languages : undefined,
          hasOccupation: profile.primary_category
            ? {
                '@type': 'Occupation',
                name: profile.primary_category.name,
                occupationLocation: { '@type': 'Country', name: 'Sri Lanka' },
              }
            : undefined,
          hasCredential: verifiedCredentials.length > 0 ? verifiedCredentials : undefined,
          worksFor: verifiedCurrentEmployer
            ? {
                '@type': 'Organization',
                name: verifiedCurrentEmployer.company_name,
                url: verifiedCurrentEmployer.company_slug
                  ? `${SITE_URL}/company/${verifiedCurrentEmployer.company_slug}`
                  : undefined,
              }
            : undefined,
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'Professionals', item: `${SITE_URL}/professionals` },
          ...(profile.primary_category
            ? [
                {
                  '@type': 'ListItem',
                  position: 3,
                  name: profile.primary_category.name,
                  item: `${SITE_URL}/professionals/${profile.primary_category.slug}`,
                },
                { '@type': 'ListItem', position: 4, name: profile.name, item: canonicalUrl },
              ]
            : [{ '@type': 'ListItem', position: 3, name: profile.name, item: canonicalUrl }]),
        ],
      },
    ],
  };

  return (
    <div className="bg-blu-warm pb-28 text-blu-ink lg:pb-20">
      {profile.is_indexable && <JsonLd data={personJsonLd} />}

      {/* Polished Full-Bleed Cover Masthead */}
      <div className="relative h-52 w-full overflow-hidden bg-blu-charcoal sm:h-72">
        {coverSrc ? (
          <img
            src={coverSrc}
            alt={tx('{0} field work cover', [profile.name])}
            className="h-full w-full object-cover object-center opacity-85"
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-r from-blu-charcoal via-blu-charcoal2 to-blu-charcoal" />
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-blu-charcoal/80 via-blu-charcoal/20 to-blu-charcoal/40" />
        <div className="blu-container relative z-10 pt-5">
          <Link
            href="/professionals"
            className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-white/20 bg-blu-charcoal/70 px-4 py-1.5 text-xs font-semibold text-white backdrop-blur-md transition hover:border-white/50 hover:bg-blu-charcoal"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {tx('Discover Skilled Professionals')}
          </Link>
        </div>
      </div>

      <div className="blu-container relative z-10 -mt-16 sm:-mt-20">
        {/* Flagship Identity Header Card */}
        <section className="rounded-panel border border-blu-border bg-blu-surface p-6 shadow-blu-soft sm:p-9">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end">
              {/* Large Framed Portrait with Verified Corner Seal */}
              <div className="relative h-28 w-28 shrink-0 sm:h-36 sm:w-36">
                {avatarSrc ? (
                  <img
                    src={avatarSrc}
                    alt={`${profile.name} portrait`}
                    className="h-full w-full rounded-2xl border-4 border-white object-cover object-top shadow-blu-elevated ring-1 ring-blu-border"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center rounded-2xl border-4 border-white bg-blu-charcoal font-display text-3xl font-extrabold text-white shadow-blu-elevated ring-1 ring-blu-border">
                    {profile.name.slice(0, 2).toUpperCase()}
                  </div>
                )}
                {profile.verification.identity_verified && (
                  <span
                    title={tx('Blu Identity Verified')}
                    className="absolute -bottom-1.5 -right-1.5 inline-flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-blu-electric text-white shadow-sm"
                  >
                    <BadgeCheck className="h-4 w-4" />
                  </span>
                )}
              </div>

              <div className="min-w-0">
                <h1 className="font-display text-2xl font-extrabold tracking-[-0.03em] text-blu-ink sm:text-4xl">
                  {profile.name}
                </h1>

                {(profile.verification.identity_verified || profile.verification.qualification_verified) && (
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    {profile.verification.identity_verified && (
                      <Badge variant="identity">
                        <BadgeCheck className="h-3.5 w-3.5" />
                        {tx('Identity Verified')}
                      </Badge>
                    )}
                    {profile.verification.qualification_verified && (
                      <Badge variant="qualification">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        {tx('Qualification Verified')}
                      </Badge>
                    )}
                  </div>
                )}

                <p className="mt-2.5 text-base font-medium text-blu-inkSecondary sm:text-lg">
                  {profile.headline || profile.primary_category?.name}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-blu-inkSecondary">
                  {profile.primary_category && (
                    <Link
                      href={`/professionals/${profile.primary_category.slug}`}
                      className="inline-flex items-center gap-1.5 font-semibold text-blu-ink hover:text-blu-electric"
                    >
                      <Briefcase className="h-4 w-4 text-blu-electric" />
                      {profile.primary_category.name}
                    </Link>
                  )}
                  {profile.district && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-4 w-4 text-blu-inkMuted" />
                      {tx('{0}{1}, Sri Lanka', [profile.sub_location ? `${profile.sub_location}, ` : '', tx(profile.district)])}
                    </span>
                  )}
                  {profile.languages.length > 0 && (
                    <span>· {profile.languages.map((name) => tx(name)).join(', ')}</span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {profile.open_to_work && <Badge variant="openToWork">{tx('Open to Work')}</Badge>}
              {profile.available_for_contract && (
                <Badge variant="neutral">{tx('Available for Contracts')}</Badge>
              )}
            </div>
          </div>

          {/* Structured Key Facts Strip (Real DB-Backed Metrics Only) */}
          <div className="mt-7 grid grid-cols-2 gap-3 rounded-card border border-blu-border bg-blu-warm p-4 sm:grid-cols-4 sm:p-5">
            <div>
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-blu-inkMuted">
                {tx('Experience')}
              </p>
              <p className="mt-1 font-display text-lg font-extrabold text-blu-ink tabular-nums">
                {profile.years_experience > 0 ? tx('{0} Years', [profile.years_experience]) : tx('Emerging Pro')}
              </p>
            </div>
            <div>
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-blu-inkMuted">
                {tx('NVQ / Credentials')}
              </p>
              <p className="mt-1 font-display text-lg font-extrabold text-blu-ink tabular-nums">
                {highestNvq ? `NVQ ${highestNvq}` : tx('{0} Listed', [profile.qualifications.length])}
              </p>
            </div>
            <div>
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-blu-inkMuted">
                {tx('Proof of Work')}
              </p>
              <p className="mt-1 font-display text-lg font-extrabold text-blu-ink tabular-nums">
                {profile.projects.length} {profile.projects.length === 1 ? tx('Project') : tx('Projects')}
              </p>
            </div>
            <div>
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-blu-inkMuted">
                {tx('Network')}
              </p>
              <p className="mt-1 inline-flex items-center gap-1.5 font-display text-lg font-extrabold text-blu-ink tabular-nums">
                <Users className="h-4 w-4 text-blu-electric" />
                {profile.network_stats?.connections_count ?? 0}
                <span className="text-xs font-semibold text-blu-inkSecondary">{tx('connections')}</span>
              </p>
            </div>
          </div>

          {/* Primary Actions & Network Controls */}
          <div className="mt-6 space-y-4 border-t border-blu-border pt-5">
            <ProfileInteractiveActions profile={profile} />
            <ProfileNetworkActions
              slug={profile.slug}
              profileId={profile.id}
              profileName={profile.name}
            />
          </div>
        </section>

        {/* Main 12-Column Editorial Content */}
        <div className="mt-7 grid gap-7 lg:grid-cols-12">
          {/* LEFT 8 COLS: Portfolio, About, Skills, Experience, Qualifications, Recommendations */}
          <div className="space-y-7 lg:col-span-8">
            {/* Proof-of-Work Portfolio (Leading Section!) */}
            <section className="rounded-panel border border-blu-border bg-blu-surface p-6 sm:p-8">
              <div className="flex items-center justify-between gap-2">
                <h2 className="type-meta text-blu-inkMuted">
                  {tx('Portfolio & Completed Work ({0})', [profile.projects.length])}
                </h2>
              </div>

              {profile.projects.length > 0 ? (
                <div className="mt-5 space-y-6">
                  {profile.projects.map((project) => (
                    <article
                      key={project.id}
                      className="rounded-card border border-blu-border bg-blu-warm/60 p-5 sm:p-6"
                    >
                      {project.has_before_after &&
                      project.before_media?.url &&
                      project.after_media?.url ? (
                        <BeforeAfterSlider
                          beforeUrl={resolveMediaUrl(project.before_media.url) || ''}
                          afterUrl={resolveMediaUrl(project.after_media.url) || ''}
                          title={project.title}
                        />
                      ) : project.media.length > 0 ? (
                        <div className="grid gap-3 sm:grid-cols-2">
                          {project.media.slice(0, 4).map((m) => (
                            <div
                              key={m.id}
                              className="aspect-[16/10] overflow-hidden rounded-control bg-blu-charcoal"
                            >
                              {m.url && (
                                <img
                                  src={resolveMediaUrl(m.url) || ''}
                                  alt={m.caption || project.title}
                                  className="h-full w-full object-cover"
                                />
                              )}
                            </div>
                          ))}
                        </div>
                      ) : null}

                      <div className="mt-5 flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <Link
                            href={`/projects/${project.slug}`}
                            className="font-display text-xl font-extrabold text-blu-ink hover:text-blu-electric"
                          >
                            {project.title}
                          </Link>
                          <p className="mt-1 text-xs font-medium text-blu-inkSecondary">
                            {[project.trade_category?.name, tx(project.district), project.completed_year]
                              .filter(Boolean)
                              .join(' · ')}
                          </p>
                        </div>
                        <Link
                          href={`/projects/${project.slug}`}
                          className="inline-flex items-center gap-1.5 text-sm font-semibold text-blu-electric hover:underline"
                        >
                          {tx('Case study')}
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Link>
                      </div>

                      {project.description && (
                        <p className="mt-3 text-base leading-relaxed text-blu-inkSecondary">
                          {project.description}
                        </p>
                      )}

                      {project.tools_materials.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-2">
                          {project.tools_materials.map((item) => (
                            <span
                              key={item}
                              className="rounded-lg border border-blu-border bg-blu-surface px-3 py-1 text-xs font-medium text-blu-inkSecondary"
                            >
                              {item}
                            </span>
                          ))}
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              ) : (
                <p className="mt-4 text-sm text-blu-inkMuted">
                  {tx('No public portfolio projects published yet.')}
                </p>
              )}
            </section>

            {/* Work updates */}
            {posts && posts.posts.length > 0 && (
              <section className="rounded-panel border border-blu-border bg-blu-surface p-6 sm:p-8">
                <h2 className="type-meta mb-5 text-blu-inkMuted">{tx('Work updates')}</h2>
                <PostFeed
                  endpoint={`/api/v1/professionals/${profile.slug}/posts`}
                  initial={posts}
                  showAuthor={false}
                  emptyText=""
                />
              </section>
            )}

            {/* About */}
            {profile.bio && (
              <section className="rounded-panel border border-blu-border bg-blu-surface p-6 sm:p-8">
                <h2 className="type-meta text-blu-inkMuted">{tx('About')}</h2>
                <p className="mt-4 whitespace-pre-line text-base leading-[1.8] text-blu-ink">
                  {profile.bio}
                </p>
                {profile.specializations.length > 0 && (
                  <div className="mt-5 flex flex-wrap gap-2">
                    {profile.specializations.map((spec) => (
                      <Badge key={spec} variant="neutral">
                        {spec}
                      </Badge>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* Skills */}
            {profile.skills.length > 0 && (
              <section className="rounded-panel border border-blu-border bg-blu-surface p-6 sm:p-8">
                <h2 className="type-meta text-blu-inkMuted">{tx('Trade Skills')}</h2>
                <div className="mt-4 flex flex-wrap gap-2">
                  {profile.skills.map((skill) => (
                    <Link
                      key={skill.id}
                      href={`/professionals?skill=${skill.slug}`}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-blu-border bg-blu-warm px-4 py-1.5 text-sm font-semibold text-blu-ink transition hover:border-blu-electric hover:text-blu-electric"
                    >
                      <span>{skill.name}</span>
                      {skill.proficiency && (
                        <span className="font-mono text-[10px] font-semibold uppercase text-blu-inkMuted">
                          · {tx(skill.proficiency)}
                        </span>
                      )}
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {/* Work Experience */}
            {profile.experiences.length > 0 && (
              <section className="rounded-panel border border-blu-border bg-blu-surface p-6 sm:p-8">
                <h2 className="type-meta text-blu-inkMuted">{tx('Work Experience & Affiliations')}</h2>
                <div className="mt-5 divide-y divide-blu-border/70">
                  {profile.experiences.map((exp) => (
                    <div key={exp.id} className="py-5 first:pt-0 last:pb-0">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-display text-lg font-extrabold text-blu-ink">
                              {exp.job_title}
                            </h3>
                            {exp.affiliation_status === 'verified' ? (
                              <Badge variant="qualification">
                                <CheckCircle2 className="h-3 w-3" />
                                {tx('Verified Affiliation')}
                              </Badge>
                            ) : exp.affiliation_status === 'pending' ? (
                              <Badge variant="neutral">{tx('Affiliation Pending')}</Badge>
                            ) : (
                              <Badge variant="selfDeclared">{tx('Self-Declared')}</Badge>
                            )}
                          </div>
                          <p className="mt-1 flex flex-wrap items-center gap-1.5 text-sm font-medium text-blu-inkSecondary">
                            {exp.company_slug ? (
                              <Link
                                href={`/company/${exp.company_slug}`}
                                className="inline-flex items-center gap-1.5 font-semibold text-blu-ink hover:text-blu-electric"
                              >
                                <Building2 className="h-4 w-4 text-blu-electric" />
                                {exp.company_name}
                              </Link>
                            ) : (
                              <span>{exp.company_name}</span>
                            )}
                            {exp.district ? <span>· {tx(exp.district)}</span> : null}
                          </p>
                        </div>
                        <span className="font-mono text-xs font-semibold text-blu-inkMuted tabular-nums">
                          {[
                            exp.start_date?.slice(0, 7),
                            exp.is_current ? tx('Present') : exp.end_date?.slice(0, 7),
                          ]
                            .filter(Boolean)
                            .join(' to ')}
                        </span>
                      </div>
                      {exp.summary && (
                        <p className="mt-3 text-base leading-relaxed text-blu-inkSecondary">
                          {exp.summary}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Qualifications & Education */}
            {(profile.qualifications.length > 0 || profile.educations.length > 0) && (
              <section className="rounded-panel border border-blu-border bg-blu-surface p-6 sm:p-8">
                <h2 className="type-meta text-blu-inkMuted">
                  {tx('Qualifications, NVQ & Vocational Education')}
                </h2>

                {profile.qualifications.length > 0 && (
                  <div className="mt-5 space-y-3">
                    {profile.qualifications.map((q) => (
                      <div
                        key={q.id}
                        className="flex flex-col justify-between gap-3 rounded-card border border-blu-border bg-blu-warm/70 p-4 sm:flex-row sm:items-center sm:p-5"
                      >
                        <div className="flex items-start gap-3">
                          <Award className="mt-0.5 h-5 w-5 shrink-0 text-blu-electric" />
                          <div>
                            <h3 className="font-display text-base font-extrabold text-blu-ink">
                              {q.title}
                              {q.nvq_level ? tx(' (NVQ {0})', [q.nvq_level]) : ''}
                            </h3>
                            <p className="mt-0.5 text-sm text-blu-inkSecondary">
                              {q.issuer}
                              {q.issued_at ? tx(' · Issued {0}', [q.issued_at.slice(0, 7)]) : ''}
                            </p>
                          </div>
                        </div>
                        {q.verification_status === 'verified' ? (
                          <Badge variant="qualification" className="self-start sm:self-center">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            {tx('Qualification Verified')}
                          </Badge>
                        ) : (
                          <Badge variant="selfDeclared" className="self-start sm:self-center">
                            {q.verification_status === 'expired' ? tx('Expired') : tx('Self-Declared')}
                          </Badge>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {profile.educations.length > 0 && (
                  <div className="mt-6 space-y-3 border-t border-blu-border pt-6">
                    {profile.educations.map((edu) => (
                      <div key={edu.id} className="flex items-start gap-3">
                        <GraduationCap className="mt-0.5 h-5 w-5 shrink-0 text-blu-inkMuted" />
                        <div>
                          <h3 className="font-display text-base font-bold text-blu-ink">
                            {edu.program_title}
                          </h3>
                          <p className="text-sm text-blu-inkSecondary">
                            {edu.institution}
                            {edu.start_year
                              ? ` · ${edu.start_year} - ${edu.is_current ? tx('Present') : edu.end_year || ''}`
                              : ''}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* Approved Professional Recommendations */}
            {profile.recommendations && profile.recommendations.length > 0 && (
              <section className="rounded-panel border border-blu-border bg-blu-surface p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="inline-flex items-center gap-2 type-meta text-blu-inkMuted">
                    <MessageSquareQuote className="h-4 w-4 text-blu-electric" />
                    {tx('Professional Recommendations ({0})', [profile.recommendations.length])}
                  </h2>
                  <span className="text-xs text-blu-inkMuted">
                    {tx('Relationship evidence explicitly labeled')}
                  </span>
                </div>

                <div className="mt-5 space-y-4">
                  {profile.recommendations.map((rec) => (
                    <article
                      key={rec.id}
                      className="rounded-card border border-blu-border bg-blu-warm/70 p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          {rec.author?.slug ? (
                            <Link
                              href={`/in/${rec.author.slug}`}
                              className="font-display text-base font-extrabold text-blu-ink hover:text-blu-electric"
                            >
                              {rec.author.name}
                            </Link>
                          ) : (
                            <p className="font-display text-base font-extrabold text-blu-ink">
                              {rec.author?.name || tx('Blu Professional')}
                            </p>
                          )}
                          <p className="text-xs text-blu-inkSecondary">
                            {tx('{0}Relationship: {1}{2}', [rec.author?.headline ? `${rec.author.headline} · ` : '', tx(rec.relationship_type.replace('_', ' ')), rec.relationship_context ? ` (${rec.relationship_context})` : ''])}
                          </p>
                        </div>
                        <Badge
                          variant={
                            rec.evidence_level === 'verified_employer_affiliation' ||
                            rec.evidence_level === 'verified_project_document'
                              ? 'qualification'
                              : 'selfDeclared'
                          }
                        >
                          {tx(rec.evidence_label)}
                        </Badge>
                      </div>
                      <p className="mt-3 text-base leading-relaxed text-blu-ink">
                        &ldquo;{rec.body}&rdquo;
                      </p>
                    </article>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* RIGHT 4 COLS: Sticky Verification Breakdown & Live Scannable QR Card */}
          <aside className="space-y-6 lg:col-span-4">
            <div className="lg:sticky lg:top-28 space-y-6">
              <div className="rounded-panel border border-blu-border bg-blu-surface p-6">
                <h2 className="type-meta text-blu-inkMuted">{tx('Verification Status')}</h2>
                <ul className="mt-4 space-y-3.5 text-sm">
                  <li className="flex items-center justify-between gap-2">
                    <span className="font-medium text-blu-ink">{tx('Government ID & Selfie')}</span>
                    <Badge
                      variant={profile.verification.identity_verified ? 'identity' : 'selfDeclared'}
                    >
                      {profile.verification.identity_verified ? tx('Identity Verified') : tx('Self-Declared')}
                    </Badge>
                  </li>
                  <li className="flex items-center justify-between gap-2">
                    <span className="font-medium text-blu-ink">{tx('Trade Credentials')}</span>
                    <Badge
                      variant={profile.verification.trade_verified ? 'identity' : 'selfDeclared'}
                    >
                      {profile.verification.trade_verified ? tx('Trade Verified') : tx('Self-Declared')}
                    </Badge>
                  </li>
                  <li className="flex items-center justify-between gap-2">
                    <span className="font-medium text-blu-ink">{tx('NVQ / Certificates')}</span>
                    <Badge
                      variant={
                        profile.verification.qualification_verified
                          ? 'qualification'
                          : 'selfDeclared'
                      }
                    >
                      {profile.verification.qualification_verified
                        ? tx('Qualification Verified')
                        : tx('Self-Declared')}
                    </Badge>
                  </li>
                </ul>

                <div className="mt-5 flex items-start gap-2.5 rounded-control bg-blu-warm p-3.5 text-xs leading-relaxed text-blu-inkSecondary">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-blu-inkMuted" />
                  <span>{profile.verification.disclaimer}</span>
                </div>
              </div>

              <WorkerDisclaimer />

              <ProfileQuickQrCard
                slug={profile.slug}
                name={profile.name}
                canonicalUrl={canonicalUrl}
              />
            </div>
          </aside>
        </div>
      </div>

      {/* Mobile Sticky Bottom Identity Bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-blu-border bg-white/95 px-5 py-3 shadow-blu-sheet backdrop-blur-xl pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden print:hidden">
        <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            {avatarSrc ? (
              <img
                src={avatarSrc}
                alt={profile.name}
                className="h-10 w-10 shrink-0 rounded-full object-cover object-top ring-1 ring-blu-border"
              />
            ) : (
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blu-charcoal text-xs font-bold text-white">
                {profile.name.slice(0, 2).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-extrabold text-blu-ink">
                {profile.name}
              </p>
              <p className="truncate font-mono text-[11px] font-medium text-blu-inkMuted">
                blu.lk/in/{profile.slug}
              </p>
            </div>
          </div>
          <Link
            href={`/in/${profile.slug}/card`}
            className="inline-flex min-h-[46px] shrink-0 items-center justify-center rounded-full bg-blu-electric px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blu-electricHover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric"
          >
            {tx('Open Blu Card')}
          </Link>
        </div>
      </div>
    </div>
  );
}
