'use client';

import { Suspense, useState } from 'react';
import { useT } from '@/lib/i18n';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowRight, Building2, ShieldCheck } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/lib/auth';

const DISTRICTS = [
  'Colombo', 'Gampaha', 'Kalutara', 'Kandy', 'Matale', 'Nuwara Eliya', 'Galle', 'Matara',
  'Hambantota', 'Jaffna', 'Kilinochchi', 'Mannar', 'Vavuniya', 'Mullaitivu', 'Batticaloa',
  'Ampara', 'Trincomalee', 'Kurunegala', 'Puttalam', 'Anuradhapura', 'Polonnaruwa',
  'Badulla', 'Moneragala', 'Ratnapura', 'Kegalle',
];

function RegisterCompanyInner() {
  const tx = useT();
  const router = useRouter();
  const params = useSearchParams();
  const inviteToken = params.get('invite') || '';
  const { authenticated, loading } = useAuth();

  const [name, setName] = useState('');
  const [tagline, setTagline] = useState('');
  const [industry, setIndustry] = useState('Electrical & MEP Contracting');
  const [companySize, setCompanySize] = useState('11-50');
  const [district, setDistrict] = useState('Colombo');
  const [foundedYear, setFoundedYear] = useState('');
  const [website, setWebsite] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await apiFetch('/api/v1/companies', {
        method: 'POST',
        body: JSON.stringify({
          name: name.trim(),
          tagline: tagline.trim() || null,
          industry: industry.trim(),
          company_size: companySize,
          district,
          founded_year: foundedYear ? Number(foundedYear) : null,
          website: website.trim() || null,
          contact_email: contactEmail.trim() || null,
          contact_phone: contactPhone.trim() || null,
          description: description.trim() || null,
          onboarding_token: inviteToken || null,
        }),
      });
      router.push('/employer/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : tx('Unable to register company.'));
    } finally {
      setSubmitting(false);
    }
  }

  if (!loading && !authenticated) {
    return (
      <div className="bg-blu-warm py-16">
        <div className="blu-container max-w-xl">
          <div className="rounded-3xl border border-blu-border bg-white p-8 text-center">
            <Building2 className="mx-auto h-10 w-10 text-blu-electric" />
            <h1 className="mt-4 font-display text-2xl font-bold text-blu-ink">
              {tx('Sign in to register your company')}
            </h1>
            <p className="mt-2 text-sm text-blu-inkSecondary">
              {tx('Use your Blu account to create and manage an employer organization. Companies never own individual worker profiles.')}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href={`/sign-in?next=${encodeURIComponent('/companies/register' + (inviteToken ? `?invite=${inviteToken}` : ''))}`}
                className="rounded-full bg-blu-electric px-6 py-2.5 text-xs font-semibold text-white hover:bg-blu-electricHover"
              >
                {tx('Sign In')}
              </Link>
              <Link
                href={`/sign-up?next=${encodeURIComponent('/companies/register' + (inviteToken ? `?invite=${inviteToken}` : ''))}`}
                className="rounded-full border border-blu-borderStrong bg-white px-6 py-2.5 text-xs font-semibold text-blu-ink"
              >
                {tx('Create Account')}
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-blu-warm py-12 lg:py-16">
      <div className="blu-container max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blu-electric">
          {tx('Employer Onboarding · Sri Lanka')}
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-[-0.03em] text-blu-ink sm:text-4xl">
          {tx('Register your company on Blu')}
        </h1>
        <p className="mt-2 text-sm text-blu-inkSecondary">
          {tx('Publish domestic skilled vacancies, confirm employee affiliations, and shortlist NVQ professionals across Sri Lanka.')}
        </p>

        {inviteToken && (
          <div className="mt-5 rounded-2xl border border-blu-electric/30 bg-blu-ice px-4 py-3 text-xs font-medium text-[#1E3A8A]">
            {tx('Approved employer onboarding invitation linked. Complete your company details below.')}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-7 rounded-3xl border border-blu-border bg-white p-6 sm:p-9 space-y-5">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
              {error}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block sm:col-span-2">
              <span className="text-xs font-semibold text-blu-ink">{tx('Company / Organization Name *')}</span>
              <input
                type="text"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={tx('e.g. Ceylon MEP Engineering (Pvt) Ltd')}
                className="blu-input mt-1.5"
              />
            </label>

            <label className="block sm:col-span-2">
              <span className="text-xs font-semibold text-blu-ink">{tx('Short Tagline')}</span>
              <input
                type="text"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                placeholder={tx('Commercial electrical, HVAC, and solar installations across Sri Lanka')}
                className="blu-input mt-1.5"
              />
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-blu-ink">{tx('Industry *')}</span>
              <input
                type="text"
                required
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                className="blu-input mt-1.5"
              />
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-blu-ink">{tx('Headquarters District *')}</span>
              <select
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="blu-input mt-1.5"
              >
                {DISTRICTS.map((d) => (
                  <option key={d} value={d}>
                    {tx(d)}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-blu-ink">{tx('Company Size')}</span>
              <select
                value={companySize}
                onChange={(e) => setCompanySize(e.target.value)}
                className="blu-input mt-1.5"
              >
                <option value="1-10">{tx('1 to 10 employees')}</option>
                <option value="11-50">{tx('11 to 50 employees')}</option>
                <option value="51-200">{tx('51 to 200 employees')}</option>
                <option value="201-500">{tx('201 to 500 employees')}</option>
                <option value="500+">{tx('500+ employees')}</option>
              </select>
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-blu-ink">{tx('Founded Year')}</span>
              <input
                type="number"
                min={1900}
                max={2030}
                value={foundedYear}
                onChange={(e) => setFoundedYear(e.target.value)}
                placeholder="2015"
                className="blu-input mt-1.5"
              />
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-blu-ink">{tx('Recruitment / Contact Email (Optional, shown publicly)')}</span>
              <input
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                placeholder="careers@company.lk"
                className="blu-input mt-1.5"
              />
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-blu-ink">{tx('Phone / Hotline (Optional, shown publicly)')}</span>
              <input
                type="tel"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="+94 11 234 5678"
                className="blu-input mt-1.5"
              />
            </label>

            <label className="block sm:col-span-2">
              <span className="text-xs font-semibold text-blu-ink">{tx('Company Website (Optional)')}</span>
              <input
                type="url"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://company.lk"
                className="blu-input mt-1.5"
              />
            </label>

            <label className="block sm:col-span-2">
              <span className="text-xs font-semibold text-blu-ink">{tx('About the Organization')}</span>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={tx('Describe your projects, safety standards, trades you hire, and career progression...')}
                className="blu-input mt-1.5"
              />
            </label>
          </div>

          <div className="flex items-start gap-2.5 rounded-2xl border border-blu-border bg-blu-warm p-4 text-xs text-blu-inkSecondary">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-blu-electric" />
            <span>
              {tx('Newly registered companies start as Unverified. Submit your Business Registration (BR) or accreditation document inside the Employer Dashboard to receive administrative review and the Verified Employer badge.')}
            </span>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-blu-charcoal px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-blu-electric disabled:opacity-60"
          >
            {submitting ? tx('Creating Company Workspace...') : tx('Create Company Profile')}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}

export default function RegisterCompanyPage() {
  return (
    <Suspense fallback={<div className="min-h-[60vh] bg-blu-warm" />}>
      <RegisterCompanyInner />
    </Suspense>
  );
}
