import { cache } from 'react';
import Link from 'next/link';
import { getLocale, getT } from '@/lib/i18n-server';
import { formatDate } from '@/lib/translate';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import {
  ArrowLeft,
  BadgeCheck,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  Users,
} from 'lucide-react';
import { apiFetch, orMissing } from '@/lib/api';
import { readCurrentSession } from '@/lib/bff-session';
import { OneTapApplyPanel } from '@/components/careers/OneTapApplyPanel';
import { JsonLd } from '@/components/seo/JsonLd';
import type { JobOpportunityItem } from '@/types/pro';

export const dynamic = 'force-dynamic';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://blu.lk').replace(/\/$/, '');

const EMP_MAP: Record<string, { label: string; schema: string }> = {
  full_time: { label: 'Full-Time Employment', schema: 'FULL_TIME' },
  part_time: { label: 'Part-Time Employment', schema: 'PART_TIME' },
  fixed_term: { label: 'Fixed-Term Employment', schema: 'TEMPORARY' },
  contract: { label: 'Contract Engagement', schema: 'CONTRACTOR' },
  apprenticeship: { label: 'Apprenticeship', schema: 'INTERN' },
  internship: { label: 'Vocational Internship', schema: 'INTERN' },
};

const SALARY_UNIT_MAP: Record<string, 'HOUR' | 'DAY' | 'WEEK' | 'MONTH' | 'YEAR'> = {
  hourly: 'HOUR',
  hour: 'HOUR',
  daily: 'DAY',
  day: 'DAY',
  weekly: 'WEEK',
  week: 'WEEK',
  monthly: 'MONTH',
  month: 'MONTH',
  yearly: 'YEAR',
  annual: 'YEAR',
  year: 'YEAR',
};

const fetchJob = cache(async (slug: string): Promise<JobOpportunityItem | null> => {
  const session = await readCurrentSession();
  const res = await orMissing(
    apiFetch<{ opportunity?: JobOpportunityItem }>(`/api/v1/jobs/${encodeURIComponent(slug)}`, {
      token: session?.token ?? null,
      cache: 'no-store',
    })
  );
  return res?.opportunity ?? null;
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const job = await fetchJob(slug);
  if (!job) {
    return { title: 'Opportunity Not Found', robots: { index: false, follow: false } };
  }

  const jobTitle = `${job.title} at ${job.company?.name || 'Employer'} (${job.district})`;
  const jobDesc =
    job.description?.slice(0, 155) ||
    `${job.title} in ${job.district}, Sri Lanka. Apply using your BLU Professional Profile.`;

  return {
    title: jobTitle,
    description: jobDesc,
    alternates: { canonical: `/jobs/${job.slug}` },
    robots: job.is_indexable
      ? { index: true, follow: true }
      : { index: false, follow: true },
    openGraph: {
      type: 'website',
      url: `${SITE_URL}/jobs/${job.slug}`,
      title: `${jobTitle} | BLU Careers`,
      description: jobDesc,
    },
    twitter: {
      card: 'summary_large_image',
      title: `${jobTitle} | BLU Careers`,
      description: jobDesc,
    },
  };
}

export default async function JobDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const tx = await getT();
  const locale = await getLocale();
  const { slug } = await params;
  const job = await fetchJob(slug);

  if (!job) {
    notFound();
  }

  const empInfo = EMP_MAP[job.employment_type] || { label: job.employment_type, schema: 'OTHER' };
  const salarySummary =
    job.salary_visibility === 'public' && (job.salary_min || job.salary_max)
      ? `${job.salary_currency || 'LKR'} ${job.salary_min?.toLocaleString() || ''}${job.salary_min && job.salary_max ? ' - ' : ''}${job.salary_max?.toLocaleString() || ''} / ${job.salary_period || 'monthly'}`
      : null;

  const salaryUnit = SALARY_UNIT_MAP[(job.salary_period || 'monthly').toLowerCase()] || 'MONTH';
  const jobUrl = `${SITE_URL}/jobs/${job.slug}`;

  const jobBreadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Careers', item: `${SITE_URL}/jobs` },
      { '@type': 'ListItem', position: 3, name: job.title, item: jobUrl },
    ],
  };

  const jobPostingSchema = job.accepting_applications
    ? {
        '@context': 'https://schema.org',
        '@type': 'JobPosting',
        url: jobUrl,
        identifier: {
          '@type': 'PropertyValue',
          name: 'BLU Sri Lanka',
          value: job.slug,
        },
        title: job.title,
        description: job.description,
        datePosted: job.published_at || new Date().toISOString(),
        validThrough: job.expires_at || undefined,
        employmentType: empInfo.schema,
        directApply: true,
        occupationalCategory: job.trade_category?.name || undefined,
        qualifications: job.min_nvq_level ? `NVQ ${job.min_nvq_level}` : undefined,
        hiringOrganization: job.company
          ? {
              '@type': 'Organization',
              name: job.company.name,
              sameAs: `${SITE_URL}/company/${job.company.slug}`,
              logo: job.company.logo_url || undefined,
            }
          : undefined,
        jobLocation: {
          '@type': 'Place',
          address: {
            '@type': 'PostalAddress',
            addressLocality: job.location_detail || job.district,
            addressRegion: job.district,
            addressCountry: job.country_code || 'LK',
          },
        },
        baseSalary:
          job.salary_visibility === 'public' && (job.salary_min || job.salary_max)
            ? {
                '@type': 'MonetaryAmount',
                currency: job.salary_currency || 'LKR',
                value: {
                  '@type': 'QuantitativeValue',
                  minValue: job.salary_min || undefined,
                  maxValue: job.salary_max || undefined,
                  unitText: salaryUnit,
                },
              }
            : undefined,
      }
    : null;

  return (
    <div className="bg-blu-warm pb-24 text-blu-ink lg:pb-0">
      <JsonLd data={jobBreadcrumbSchema} />
      {jobPostingSchema && <JsonLd data={jobPostingSchema} />}

      {/* Premium Deep Charcoal Job Header Banner */}
      <section className="relative overflow-hidden border-b border-white/[0.08] bg-blu-charcoal py-12 text-white lg:py-16">
        <div className="blu-container relative z-10">
          <Link
            href="/jobs"
            className="inline-flex items-center gap-2 text-sm font-semibold text-blu-darkSecondary transition hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            {tx('Back to Blu Careers')}
          </Link>

          <div className="mt-6 max-w-4xl">
            <div className="flex flex-wrap items-center gap-2.5 text-sm text-[#C8CDD8]">
              {job.company && (
                <Link
                  href={`/company/${job.company.slug}`}
                  className="inline-flex items-center gap-2 font-bold text-white transition hover:text-blu-sky"
                >
                  <Building2 className="h-4 w-4 text-blu-electric" />
                  {job.company.name}
                  {job.company.is_verified && (
                    <BadgeCheck
                      className="h-4 w-4 text-blu-sky"
                      aria-label={tx('Verified Employer')}
                    />
                  )}
                </Link>
              )}
              <span className="text-white/30">·</span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-blu-sky" />
                {tx('{0}, Sri Lanka', [job.district])}
              </span>
              {job.trade_category && (
                <>
                  <span className="text-white/30">·</span>
                  <span className="font-semibold text-blu-sky">{job.trade_category.name}</span>
                </>
              )}
            </div>

            <h1 className="mt-4 font-display text-3xl font-extrabold leading-[1.08] tracking-[-0.035em] text-white sm:text-5xl lg:text-[54px]">
              {job.title}
            </h1>

            {job.salary_visibility === 'public' && (job.salary_min || job.salary_max) && (
              <div className="mt-6 inline-flex flex-wrap items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-5 py-2 text-base font-bold text-emerald-300 tabular-nums">
                {tx('Remuneration: {0} {1}{2}{3} / {4}', [job.salary_currency || 'LKR', job.salary_min ? job.salary_min.toLocaleString() : '', job.salary_min && job.salary_max ? ' - ' : '', job.salary_max ? job.salary_max.toLocaleString() : '', tx(job.salary_period || 'monthly')])}
              </div>
            )}
          </div>

          {/* Spacious Charcoal Key-Facts Grid */}
          <div className="mt-8 grid gap-4 rounded-2xl border border-white/[0.12] bg-blu-charcoal3 p-5 sm:grid-cols-2 lg:grid-cols-4 lg:p-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.14em] text-blu-darkMuted">
                {tx('Employment Type')}
              </span>
              <p className="mt-1.5 text-base font-extrabold text-white">{tx(empInfo.label)}</p>
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.14em] text-blu-darkMuted">
                {tx('Work Location')}
              </span>
              <p className="mt-1.5 text-base font-extrabold text-white">
                {job.location_detail ? `${job.location_detail}, ${tx(job.district)}` : tx(job.district)}
              </p>
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.14em] text-blu-darkMuted">
                {tx('Experience & NVQ')}
              </span>
              <p className="mt-1.5 text-base font-extrabold text-white tabular-nums">
                {tx('{0}+ yrs{1}', [job.min_years_experience, job.min_nvq_level ? tx(' · Min NVQ {0}', [job.min_nvq_level]) : ''])}
              </p>
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.14em] text-blu-darkMuted">
                {tx('Openings')}
              </span>
              <p className="mt-1.5 text-base font-extrabold text-white tabular-nums">
                {job.vacancies_count || 1}{' '}
                {(job.vacancies_count || 1) === 1 ? 'position' : 'positions'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Vacancy Narrative + Sticky Apply Column */}
      <div className="blu-container py-12 lg:py-16">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-8">
            <section className="rounded-3xl border border-blu-border bg-white p-7 sm:p-10">
              <div>
                <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-blu-electric">
                  {tx('Role Description & Responsibilities')}
                </h2>
                <p className="mt-4 whitespace-pre-line text-[17px] leading-[1.85] text-blu-charcoal2">
                  {job.description}
                </p>
              </div>

              {job.required_skills && job.required_skills.length > 0 && (
                <div className="mt-9 border-t border-blu-border pt-8">
                  <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-blu-inkSecondary">
                    {tx('Required Technical Skills')}
                  </h2>
                  <div className="mt-4 flex flex-wrap gap-2.5">
                    {job.required_skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-full border border-blu-borderStrong bg-blu-warm px-4 py-2 text-sm font-semibold text-blu-ink"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {job.required_qualifications && job.required_qualifications.length > 0 && (
                <div className="mt-9 border-t border-blu-border pt-8">
                  <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-blu-inkSecondary">
                    {tx('Preferred Qualifications & Certifications')}
                  </h2>
                  <ul className="mt-4 space-y-3 text-base text-blu-charcoal2">
                    {job.required_qualifications.map((q) => (
                      <li key={q} className="flex items-start gap-3">
                        <CheckCircle2 className="mt-1 h-5 w-5 shrink-0 text-blu-electric" />
                        <span>{q}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {job.application_instructions && (
                <div className="mt-9 rounded-2xl border border-blu-borderStrong bg-blu-warm p-6 text-[15px] leading-relaxed text-blu-charcoal3">
                  <p className="font-display text-base font-extrabold text-blu-ink">
                    {tx('Application Notes from Employer')}
                  </p>
                  <p className="mt-2 whitespace-pre-line">{job.application_instructions}</p>
                </div>
              )}

              <div className="mt-9 flex flex-wrap items-center gap-5 border-t border-blu-border pt-6 text-sm text-blu-inkSecondary">
                {job.published_at && (
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-4 w-4 text-blu-inkMuted" />
                    {tx('Posted {0}', [formatDate(job.published_at, locale)])}
                  </span>
                )}
                {job.expires_at && (
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-4 w-4 text-blu-inkMuted" />
                    {tx('Deadline {0}', [formatDate(job.expires_at, locale)])}
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <Users className="h-4 w-4 text-blu-inkMuted" />
                  {tx('{0} applicants', [job.applications_count])}
                </span>
              </div>
            </section>
          </div>

          {/* Right Sticky Apply & Employer Column */}
          <div id="apply-panel" className="scroll-mt-24 space-y-6 lg:col-span-4">
            <div className="lg:sticky lg:top-28 space-y-6">
              <OneTapApplyPanel opportunity={job} />

              {job.company && (
                <div className="rounded-3xl border border-blu-border bg-white p-7">
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-blu-inkSecondary">
                    {tx('Hiring Organization')}
                  </p>
                  <div className="mt-4 flex items-center gap-3.5">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-blu-charcoal2 font-display text-base font-extrabold text-white">
                      {job.company.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-display text-lg font-extrabold text-blu-ink">
                        {job.company.name}
                      </p>
                      <p className="text-sm text-blu-inkSecondary">
                        {job.company.is_verified ? tx('Verified Employer') : tx('Registered Organization')}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center gap-2 text-sm text-blu-inkSecondary">
                    <MapPin className="h-4 w-4 text-blu-electric" />
                    <span>
                      {tx(job.company.district || job.district)} ·{' '}
                      {job.company.industry || tx('Skilled Trades')}
                    </span>
                  </div>
                  <Link
                    href={`/company/${job.company.slug}`}
                    className="mt-5 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-blu-borderStrong bg-blu-warm px-5 py-3 text-sm font-semibold text-blu-ink transition hover:border-blu-charcoal2 hover:bg-white"
                  >
                    <Briefcase className="h-4 w-4" />
                    {tx('View Company Profile')}
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Bottom Apply CTA Bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-blu-border bg-white/95 px-5 py-3 shadow-blu-sheet backdrop-blur-xl pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden print:hidden">
        <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-blu-inkMuted">
              {tx(empInfo.label)} · {tx(job.district)}
            </p>
            <p className="truncate text-sm font-extrabold text-blu-ink tabular-nums">
              {salarySummary || job.title}
            </p>
          </div>
          <a
            href="#apply-panel"
            className="inline-flex min-h-[46px] shrink-0 items-center justify-center rounded-full bg-blu-electric px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blu-electricHover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric"
          >
            {job.has_applied ? tx('View Application') : tx('Review & Apply')}
          </a>
        </div>
      </div>
    </div>
  );
}
