import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import {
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
import { apiFetch, resolveMediaUrl } from '@/lib/api';
import { BeforeAfterSlider } from '@/components/pro/BeforeAfterSlider';
import { ProfileInteractiveActions } from '@/components/pro/ProfileInteractiveActions';
import { ProfileNetworkActions } from '@/components/network/ProfileNetworkActions';
import { JsonLd } from '@/components/seo/JsonLd';
import type { ProfessionalProfileDetail } from '@/types/pro';

export const dynamic = 'force-dynamic';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://blu.lk').replace(/\/$/, '');

async function loadPublicProfile(username: string): Promise<ProfessionalProfileDetail | null> {
  try {
    const res = await apiFetch<{ profile?: ProfessionalProfileDetail }>(
      `/api/v1/professionals/${encodeURIComponent(username)}`,
      { token: null, cache: 'no-store' }
    );
    return res.profile ?? null;
  } catch {
    return null;
  }
}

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
    alternates: { canonical: `/in/${profile.slug}` },
    robots: profile.is_indexable
      ? { index: true, follow: true }
      : { index: false, follow: false },
    openGraph: {
      type: 'profile',
      url: `${SITE_URL}/in/${profile.slug}`,
      title: `${title} | Blu`,
      description,
    },
  };
}

export default async function PublicProfessionalProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const profile = await loadPublicProfile(username);

  if (!profile) {
    notFound();
  }

  const personJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: profile.name,
    url: `${SITE_URL}/in/${profile.slug}`,
    jobTitle: profile.headline || profile.primary_category?.name || 'Skilled Professional',
    description: profile.bio || profile.headline,
    image: profile.avatar_url ? resolveMediaUrl(profile.avatar_url) : undefined,
    address: profile.district
      ? {
          '@type': 'PostalAddress',
          addressRegion: profile.district,
          addressCountry: 'LK',
        }
      : undefined,
    knowsAbout: profile.skills.map((s) => s.name),
  };

  return (
    <div className="bg-blu-warm pb-28 lg:pb-20">
      {profile.is_indexable && <JsonLd data={personJsonLd} />}

      {/* Cover Banner */}
      <div className="h-48 w-full overflow-hidden bg-[#181C23] sm:h-60">
        {profile.cover_url ? (
          <img
            src={resolveMediaUrl(profile.cover_url) || ''}
            alt={`${profile.name} cover`}
            className="h-full w-full object-cover opacity-90"
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-r from-[#181C23] via-[#252830] to-[#181C23]" />
        )}
      </div>

      <div className="blu-container -mt-14 sm:-mt-16">
        {/* Identity Header Card */}
        <div className="rounded-3xl border border-[#E5E7EB] bg-white p-6 shadow-sm sm:p-9">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end">
              {profile.avatar_url ? (
                <img
                  src={resolveMediaUrl(profile.avatar_url) || ''}
                  alt={profile.name}
                  className="h-24 w-24 rounded-2xl border-4 border-white object-cover shadow-sm sm:h-32 sm:w-32"
                />
              ) : (
                <div className="flex h-24 w-24 items-center justify-center rounded-2xl border-4 border-white bg-[#1D212A] font-display text-3xl font-bold text-white shadow-sm sm:h-32 sm:w-32">
                  {profile.name.slice(0, 2).toUpperCase()}
                </div>
              )}

              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="font-display text-2xl font-bold tracking-[-0.03em] text-[#111318] sm:text-4xl">
                    {profile.name}
                  </h1>
                  {profile.verification.identity_verified && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#0055FF]/10 px-3 py-1 text-xs font-semibold text-[#0055FF]">
                      <BadgeCheck className="h-4 w-4" />
                      Identity Verified
                    </span>
                  )}
                  {profile.verification.qualification_verified && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                      <ShieldCheck className="h-4 w-4" />
                      Qualification Verified
                    </span>
                  )}
                </div>

                <p className="mt-1.5 text-base font-medium text-[#374151] sm:text-lg">
                  {profile.headline || profile.primary_category?.name}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-sm text-[#525866]">
                  {profile.primary_category && (
                    <Link
                      href={`/professionals/${profile.primary_category.slug}`}
                      className="inline-flex items-center gap-1 font-semibold text-[#111318] hover:text-[#0055FF]"
                    >
                      <Briefcase className="h-3.5 w-3.5 text-[#0055FF]" />
                      {profile.primary_category.name}
                    </Link>
                  )}
                  {profile.district && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-[#6E6E73]" />
                      {profile.sub_location ? `${profile.sub_location}, ` : ''}
                      {profile.district}, Sri Lanka
                    </span>
                  )}
                  {profile.years_experience > 0 && (
                    <span>· {profile.years_experience} years experience</span>
                  )}
                  {profile.languages.length > 0 && (
                    <span>· {profile.languages.join(', ')}</span>
                  )}
                  {profile.network_stats &&
                    (profile.network_stats.connections_count > 0 ||
                      profile.network_stats.followers_count > 0) && (
                      <span className="inline-flex items-center gap-1 font-medium text-[#111318]">
                        · <Users className="h-3.5 w-3.5 text-[#0055FF]" />
                        {profile.network_stats.connections_count} connections ·{' '}
                        {profile.network_stats.followers_count} followers
                      </span>
                    )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {profile.open_to_work && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  Open to Work
                </span>
              )}
              {profile.available_for_contract && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F7F6F2] px-3 py-1 text-xs font-semibold text-[#111318] ring-1 ring-[#E5E7EB]">
                  Available for Contracts
                </span>
              )}
            </div>
          </div>

          <div className="mt-6 space-y-4 border-t border-[#E5E7EB] pt-5">
            <ProfileInteractiveActions profile={profile} />
            <ProfileNetworkActions
              slug={profile.slug}
              profileId={profile.id}
              profileName={profile.name}
            />
          </div>
        </div>

        {/* Main 2-Column Content */}
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          {/* LEFT 8 COLS: About, Portfolio, Skills, Experience, Qualifications */}
          <div className="space-y-6 lg:col-span-8">
            {/* About */}
            {profile.bio && (
              <section className="rounded-3xl border border-[#E5E7EB] bg-white p-6 sm:p-8">
                <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#525866]">
                  About
                </h2>
                <p className="mt-4 whitespace-pre-line text-base leading-[1.8] text-[#252830]">
                  {profile.bio}
                </p>
                {profile.specializations.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {profile.specializations.map((spec) => (
                      <span
                        key={spec}
                        className="rounded-full bg-[#F7F6F2] px-3 py-1 text-xs font-semibold text-[#111318]"
                      >
                        {spec}
                      </span>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* Proof-of-Work Portfolio */}
            <section className="rounded-2xl border border-[#E5E7EB] bg-white p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-[#525866]">
                  Portfolio &amp; Completed Work ({profile.projects.length})
                </h2>
              </div>

              {profile.projects.length > 0 ? (
                <div className="mt-5 space-y-6">
                  {profile.projects.map((project) => (
                    <article
                      key={project.id}
                      className="rounded-2xl border border-[#E5E7EB] bg-[#F7F6F2]/50 p-5"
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
                        <div className="grid gap-2.5 sm:grid-cols-2">
                          {project.media.slice(0, 4).map((m) => (
                            <div
                              key={m.id}
                              className="aspect-[16/10] overflow-hidden rounded-xl bg-[#111318]"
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

                      <div className="mt-4 flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <Link
                            href={`/projects/${project.slug}`}
                            className="font-display text-lg font-bold text-[#111318] hover:text-[#0055FF]"
                          >
                            {project.title}
                          </Link>
                          <p className="mt-0.5 text-xs text-[#525866]">
                            {[project.trade_category?.name, project.district, project.completed_year]
                              .filter(Boolean)
                              .join(' · ')}
                          </p>
                        </div>
                        <Link
                          href={`/projects/${project.slug}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#0055FF] hover:underline"
                        >
                          Project link
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Link>
                      </div>

                      {project.description && (
                        <p className="mt-2.5 text-sm leading-relaxed text-[#374151]">
                          {project.description}
                        </p>
                      )}

                      {project.tools_materials.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {project.tools_materials.map((item) => (
                            <span
                              key={item}
                              className="rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#525866]"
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
                <p className="mt-4 text-sm text-[#6E6E73]">
                  No public portfolio projects published yet.
                </p>
              )}
            </section>

            {/* Skills */}
            {profile.skills.length > 0 && (
              <section className="rounded-2xl border border-[#E5E7EB] bg-white p-6">
                <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-[#525866]">
                  Trade Skills
                </h2>
                <div className="mt-4 flex flex-wrap gap-2">
                  {profile.skills.map((skill) => (
                    <Link
                      key={skill.id}
                      href={`/professionals?skill=${skill.slug}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-[#F7F6F2] px-3.5 py-1.5 text-xs font-semibold text-[#111318] transition hover:border-[#0055FF] hover:text-[#0055FF]"
                    >
                      <span>{skill.name}</span>
                      {skill.proficiency && (
                        <span className="text-[10px] font-medium uppercase text-[#6E6E73]">
                          · {skill.proficiency}
                        </span>
                      )}
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {/* Work Experience */}
            {profile.experiences.length > 0 && (
              <section className="rounded-2xl border border-[#E5E7EB] bg-white p-6">
                <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-[#525866]">
                  Work Experience
                </h2>
                <div className="mt-4 divide-y divide-[#F0F0F2]">
                  {profile.experiences.map((exp) => (
                    <div key={exp.id} className="py-4 first:pt-0 last:pb-0">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-display text-base font-bold text-[#111318]">
                              {exp.job_title}
                            </h3>
                            {exp.affiliation_status === 'verified' ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200">
                                <CheckCircle2 className="h-3 w-3" />
                                Verified Affiliation
                              </span>
                            ) : exp.affiliation_status === 'pending' ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                                Affiliation Pending
                              </span>
                            ) : (
                              <span className="rounded-full bg-[#F7F6F2] px-2 py-0.5 text-[10px] font-semibold text-[#6E6E73]">
                                Self-Declared
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-sm font-medium text-[#525866]">
                            {exp.company_slug ? (
                              <Link
                                href={`/company/${exp.company_slug}`}
                                className="inline-flex items-center gap-1 font-semibold text-[#111318] hover:text-[#0055FF]"
                              >
                                <Building2 className="h-3.5 w-3.5 text-[#0055FF]" />
                                {exp.company_name}
                              </Link>
                            ) : (
                              <span>{exp.company_name}</span>
                            )}
                            {exp.district ? <span>· {exp.district}</span> : null}
                          </p>
                        </div>
                        <span className="text-xs font-semibold text-[#6E6E73]">
                          {[
                            exp.start_date?.slice(0, 7),
                            exp.is_current ? 'Present' : exp.end_date?.slice(0, 7),
                          ]
                            .filter(Boolean)
                            .join(' to ')}
                        </span>
                      </div>
                      {exp.summary && (
                        <p className="mt-2 text-sm leading-relaxed text-[#374151]">{exp.summary}</p>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Qualifications & Education */}
            {(profile.qualifications.length > 0 || profile.educations.length > 0) && (
              <section className="rounded-2xl border border-[#E5E7EB] bg-white p-6">
                <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-[#525866]">
                  Qualifications, NVQ &amp; Vocational Education
                </h2>

                {profile.qualifications.length > 0 && (
                  <div className="mt-4 space-y-3">
                    {profile.qualifications.map((q) => (
                      <div
                        key={q.id}
                        className="flex flex-col justify-between gap-2 rounded-xl border border-[#E5E7EB] bg-[#F7F6F2]/60 p-4 sm:flex-row sm:items-center"
                      >
                        <div className="flex items-start gap-3">
                          <Award className="mt-0.5 h-5 w-5 shrink-0 text-[#0055FF]" />
                          <div>
                            <h3 className="font-display text-sm font-bold text-[#111318]">
                              {q.title}
                              {q.nvq_level ? ` (NVQ ${q.nvq_level})` : ''}
                            </h3>
                            <p className="text-xs text-[#525866]">
                              {q.issuer}
                              {q.issued_at ? ` · Issued ${q.issued_at.slice(0, 7)}` : ''}
                            </p>
                          </div>
                        </div>
                        {q.verification_status === 'verified' ? (
                          <span className="inline-flex shrink-0 items-center gap-1 self-start rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 sm:self-center">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Qualification Verified
                          </span>
                        ) : (
                          <span className="inline-flex shrink-0 self-start rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-[#6E6E73] ring-1 ring-[#E5E7EB] sm:self-center">
                            Self-Declared
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {profile.educations.length > 0 && (
                  <div className="mt-5 space-y-3 border-t border-[#E5E7EB] pt-5">
                    {profile.educations.map((edu) => (
                      <div key={edu.id} className="flex items-start gap-3">
                        <GraduationCap className="mt-0.5 h-5 w-5 shrink-0 text-[#525866]" />
                        <div>
                          <h3 className="font-display text-sm font-bold text-[#111318]">
                            {edu.program_title}
                          </h3>
                          <p className="text-xs text-[#525866]">
                            {edu.institution}
                            {edu.start_year
                              ? ` · ${edu.start_year} - ${edu.is_current ? 'Present' : edu.end_year || ''}`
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
              <section className="rounded-2xl border border-[#E5E7EB] bg-white p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#525866]">
                    <MessageSquareQuote className="h-4 w-4 text-[#0055FF]" />
                    Professional Recommendations ({profile.recommendations.length})
                  </h2>
                  <span className="text-[11px] text-[#6E6E73]">
                    Relationship evidence explicitly labeled
                  </span>
                </div>

                <div className="mt-4 space-y-4">
                  {profile.recommendations.map((rec) => (
                    <article
                      key={rec.id}
                      className="rounded-2xl border border-[#E5E7EB] bg-[#F7F6F2]/60 p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          {rec.author?.slug ? (
                            <Link
                              href={`/in/${rec.author.slug}`}
                              className="font-display text-sm font-bold text-[#111318] hover:text-[#0055FF]"
                            >
                              {rec.author.name}
                            </Link>
                          ) : (
                            <p className="font-display text-sm font-bold text-[#111318]">
                              {rec.author?.name || 'Blu Professional'}
                            </p>
                          )}
                          <p className="text-xs text-[#525866]">
                            {rec.author?.headline ? `${rec.author.headline} · ` : ''}
                            Relationship: {rec.relationship_type.replace('_', ' ')}
                            {rec.relationship_context ? ` (${rec.relationship_context})` : ''}
                          </p>
                        </div>
                        <span
                          className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            rec.evidence_level === 'verified_employer_affiliation' ||
                            rec.evidence_level === 'verified_project_document'
                              ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                              : 'bg-white text-[#525866] ring-1 ring-[#E5E7EB]'
                          }`}
                        >
                          {rec.evidence_level === 'verified_employer_affiliation' ||
                          rec.evidence_level === 'verified_project_document' ? (
                            <CheckCircle2 className="h-3 w-3" />
                          ) : null}
                          {rec.evidence_label}
                        </span>
                      </div>
                      <p className="mt-3 text-sm leading-relaxed text-[#252830]">
                        &ldquo;{rec.body}&rdquo;
                      </p>
                    </article>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* RIGHT 4 COLS: Verification Breakdown & Quick Summary */}
          <aside className="space-y-5 lg:col-span-4">
            <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6">
              <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-[#525866]">
                Verification Status
              </h2>
              <ul className="mt-4 space-y-3 text-xs">
                <li className="flex items-center justify-between">
                  <span className="font-medium text-[#111318]">Government ID &amp; Selfie</span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-semibold ${
                      profile.verification.identity_verified
                        ? 'bg-[#0055FF]/10 text-[#0055FF]'
                        : 'bg-[#F5F5F7] text-[#6E6E73]'
                    }`}
                  >
                    {profile.verification.identity_verified ? 'Identity Verified' : 'Self-Declared'}
                  </span>
                </li>
                <li className="flex items-center justify-between">
                  <span className="font-medium text-[#111318]">Trade Credentials</span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-semibold ${
                      profile.verification.trade_verified
                        ? 'bg-[#0055FF]/10 text-[#0055FF]'
                        : 'bg-[#F5F5F7] text-[#6E6E73]'
                    }`}
                  >
                    {profile.verification.trade_verified ? 'Trade Verified' : 'Self-Declared'}
                  </span>
                </li>
                <li className="flex items-center justify-between">
                  <span className="font-medium text-[#111318]">NVQ / Certificates</span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-semibold ${
                      profile.verification.qualification_verified
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-[#F5F5F7] text-[#6E6E73]'
                    }`}
                  >
                    {profile.verification.qualification_verified
                      ? 'Qualification Verified'
                      : 'Self-Declared'}
                  </span>
                </li>
              </ul>

              <div className="mt-4 flex items-start gap-2 rounded-xl bg-[#F7F6F2] p-3 text-[11px] leading-relaxed text-[#525866]">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#6E6E73]" />
                <span>{profile.verification.disclaimer}</span>
              </div>
            </div>

            <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6">
              <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-[#525866]">
                Canonical Profile &amp; Blu Card
              </h2>
              <p className="mt-2 font-mono text-xs font-semibold text-[#111318]">
                blu.lk/in/{profile.slug}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#525866]">
                Open the digital Blu Card to scan the QR code, download a vCard contact file, or
                export a printable business card.
              </p>
              <Link
                href={`/in/${profile.slug}/card`}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#111318] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#0055FF]"
              >
                Open Digital Blu Card
              </Link>
            </div>
          </aside>
        </div>
      </div>

      {/* Mobile Sticky Bottom Identity Bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-blu-border bg-white/95 px-5 py-3 shadow-blu-sheet backdrop-blur-xl pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden print:hidden">
        <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate font-display text-sm font-extrabold text-blu-ink">
              {profile.name}
            </p>
            <p className="truncate font-mono text-[11px] font-medium text-blu-inkMuted">
              blu.lk/in/{profile.slug}
            </p>
          </div>
          <Link
            href={`/in/${profile.slug}/card`}
            className="inline-flex min-h-[46px] shrink-0 items-center justify-center rounded-full bg-blu-electric px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blu-electricHover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric"
          >
            Open Blu Card
          </Link>
        </div>
      </div>
    </div>
  );
}
