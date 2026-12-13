import Link from 'next/link';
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
import { apiFetch } from '@/lib/api';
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

async function fetchJob(slug: string): Promise<JobOpportunityItem | null> {
  try {
    const res = await apiFetch<{ opportunity?: JobOpportunityItem }>(
      `/api/v1/jobs/${encodeURIComponent(slug)}`,
      { token: null, cache: 'no-store' }
    );
    return res.opportunity ?? null;
  } catch {
    return null;
  }
}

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

  return {
    title: `${job.title} at ${job.company?.name || 'Employer'} (${job.district}) | Blu Careers`,
    description:
      job.description?.slice(0, 155) ||
      `${job.title} in ${job.district}, Sri Lanka. Apply using your Blu Professional Profile.`,
    alternates: { canonical: `/jobs/${job.slug}` },
    // Closed or expired vacancies are removed from eligible job indexing automatically.
    robots: job.is_indexable
      ? { index: true, follow: true }
      : { index: false, follow: true },
  };
}

export default async function JobDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const job = await fetchJob(slug);

  if (!job) {
    notFound();
  }

  const empInfo = EMP_MAP[job.employment_type] || { label: job.employment_type, schema: 'OTHER' };

  // Emit JobPosting JSON-LD strictly for genuine eligible open vacancies.
  const jobPostingSchema = job.accepting_applications
    ? {
        '@context': 'https://schema.org',
        '@type': 'JobPosting',
        title: job.title,
        description: job.description,
        datePosted: job.published_at || new Date().toISOString(),
        validThrough: job.expires_at || undefined,
        employmentType: empInfo.schema,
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
                  unitText: (job.salary_period || 'MONTH').toUpperCase(),
                },
              }
            : undefined,
      }
    : null;

  return (
    <div className="bg-[#F7F6F2] py-10 lg:py-14">
      {jobPostingSchema && <JsonLd data={jobPostingSchema} />}

      <div className="blu-container">
        <Link
          href="/jobs"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#525866] hover:text-[#111318]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Blu Careers
        </Link>

        <div className="mt-6 grid gap-7 lg:grid-cols-12">
          {/* Main Vacancy Narrative */}
          <div className="space-y-6 lg:col-span-8">
            <section className="rounded-3xl border border-[#E5E7EB] bg-white p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#525866]">
                {job.company && (
                  <Link
                    href={`/company/${job.company.slug}`}
                    className="inline-flex items-center gap-1.5 font-semibold text-[#111318] hover:text-[#0055FF]"
                  >
                    <Building2 className="h-4 w-4 text-[#0055FF]" />
                    {job.company.name}
                    {job.company.is_verified && (
                      <BadgeCheck className="h-4 w-4 text-[#0055FF]" aria-label="Verified Employer" />
                    )}
                  </Link>
                )}
                <span>·</span>
                <span>{job.district}, Sri Lanka</span>
              </div>

              <h1 className="mt-3 font-display text-2xl font-bold tracking-[-0.03em] text-[#111318] sm:text-4xl">
                {job.title}
              </h1>

              <div className="mt-5 grid gap-3 rounded-2xl bg-[#F7F6F2] p-4 text-xs sm:grid-cols-2 md:grid-cols-4">
                <div>
                  <span className="text-[#6E6E73]">Employment Type</span>
                  <p className="mt-0.5 font-bold text-[#111318]">{empInfo.label}</p>
                </div>
                <div>
                  <span className="text-[#6E6E73]">Location</span>
                  <p className="mt-0.5 font-bold text-[#111318]">
                    {job.location_detail ? `${job.location_detail}, ${job.district}` : job.district}
                  </p>
                </div>
                <div>
                  <span className="text-[#6E6E73]">Experience / NVQ</span>
                  <p className="mt-0.5 font-bold text-[#111318]">
                    {job.min_years_experience}+ yrs
                    {job.min_nvq_level ? ` · Min NVQ ${job.min_nvq_level}` : ''}
                  </p>
                </div>
                <div>
                  <span className="text-[#6E6E73]">Openings</span>
                  <p className="mt-0.5 font-bold text-[#111318] tabular-nums">
                    {job.vacancies_count || 1} {(job.vacancies_count || 1) === 1 ? 'position' : 'positions'}
                  </p>
                </div>
              </div>

              {job.salary_visibility === 'public' && (job.salary_min || job.salary_max) && (
                <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3.5 py-1.5 text-xs font-bold text-emerald-800 tabular-nums">
                  Remuneration: {job.salary_currency || 'LKR'}{' '}
                  {job.salary_min ? job.salary_min.toLocaleString() : ''}
                  {job.salary_min && job.salary_max ? ' - ' : ''}
                  {job.salary_max ? job.salary_max.toLocaleString() : ''} / {job.salary_period || 'monthly'}
                </div>
              )}

              <div className="mt-6 border-t border-[#F0F0F2] pt-6">
                <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#6E6E73]">
                  Role Description &amp; Responsibilities
                </h2>
                <p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed text-[#252830]">
                  {job.description}
                </p>
              </div>

              {job.required_skills && job.required_skills.length > 0 && (
                <div className="mt-6 border-t border-[#F0F0F2] pt-6">
                  <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#6E6E73]">
                    Required Technical Skills
                  </h2>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {job.required_skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-full border border-[#E5E7EB] bg-[#F7F6F2] px-3 py-1 text-xs font-semibold text-[#111318]"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {job.required_qualifications && job.required_qualifications.length > 0 && (
                <div className="mt-6 border-t border-[#F0F0F2] pt-6">
                  <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#6E6E73]">
                    Preferred Qualifications &amp; Certifications
                  </h2>
                  <ul className="mt-3 space-y-2 text-sm text-[#252830]">
                    {job.required_qualifications.map((q) => (
                      <li key={q} className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0055FF]" />
                        <span>{q}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {job.application_instructions && (
                <div className="mt-6 rounded-2xl border border-[#E5E7EB] bg-[#F7F6F2] p-4 text-xs leading-relaxed text-[#374151]">
                  <p className="font-bold text-[#111318]">Application Notes from Employer</p>
                  <p className="mt-1 whitespace-pre-line">{job.application_instructions}</p>
                </div>
              )}

              <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-[#F0F0F2] pt-4 text-xs text-[#6E6E73]">
                {job.published_at && (
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    Posted {new Date(job.published_at).toLocaleDateString('en-LK')}
                  </span>
                )}
                {job.expires_at && (
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    Deadline {new Date(job.expires_at).toLocaleDateString('en-LK')}
                  </span>
                )}
                <span className="inline-flex items-center gap-1">
                  <Users className="h-3.5 w-3.5" />
                  {job.applications_count || 0} applicants
                </span>
              </div>
            </section>
          </div>

          {/* Right Apply & Employer Sidebar */}
          <aside className="space-y-6 lg:col-span-4">
            <OneTapApplyPanel opportunity={job} />

            {job.company && (
              <div className="rounded-3xl border border-[#E5E7EB] bg-white p-6 space-y-3">
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#6E6E73]">
                  Hiring Organization
                </p>
                <div className="flex items-center gap-3">
                  {job.company.logo_url ? (
                    <img
                      src={job.company.logo_url}
                      alt={job.company.name}
                      className="h-12 w-12 rounded-xl border border-[#E5E7EB] object-cover"
                    />
                  ) : (
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#111318] font-display text-sm font-bold text-white">
                      {job.company.name.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="truncate font-display text-base font-bold text-[#111318]">
                      {job.company.name}
                    </p>
                    <p className="text-xs text-[#525866]">
                      {job.company.is_verified ? 'Verified Employer' : 'Self-Declared Company'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-xs text-[#525866]">
                  <MapPin className="h-3.5 w-3.5" />
                  {job.company.district || 'Sri Lanka'}
                  {job.company.industry ? ` · ${job.company.industry}` : ''}
                </div>
                <Link
                  href={`/company/${job.company.slug}`}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-[#D2D2D7] bg-white px-4 py-2 text-xs font-semibold text-[#111318] hover:border-[#111318]"
                >
                  <Briefcase className="h-3.5 w-3.5" />
                  View Company Profile
                </Link>
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
