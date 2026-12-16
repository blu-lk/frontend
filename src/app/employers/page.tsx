'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Building2, CheckCircle2, GraduationCap, ShieldCheck } from 'lucide-react';
import { apiFetch } from '@/lib/api';

const DISTRICTS = [
  'Colombo', 'Gampaha', 'Kalutara', 'Kandy', 'Matale', 'Nuwara Eliya',
  'Galle', 'Matara', 'Hambantota', 'Jaffna', 'Kilinochchi', 'Mannar',
  'Vavuniya', 'Mullaitivu', 'Batticaloa', 'Ampara', 'Trincomalee',
  'Kurunegala', 'Puttalam', 'Anuradhapura', 'Polonnaruwa', 'Badulla',
  'Moneragala', 'Ratnapura', 'Kegalle',
];

const TRADE_OPTIONS = [
  { slug: 'electrical-industrial-wiring', label: 'Electrical & Industrial Wiring' },
  { slug: 'hvac-refrigeration', label: 'HVAC & Refrigeration' },
  { slug: 'solar-renewable-energy', label: 'Solar PV & Renewables' },
  { slug: 'plumbing-mep', label: 'Plumbing & MEP Systems' },
  { slug: 'automotive-heavy-machinery', label: 'Automotive & Heavy Machinery' },
  { slug: 'welding-metal-fabrication', label: 'Welding & Metal Fabrication' },
  { slug: 'carpentry-joinery-aluminium', label: 'Carpentry & Aluminium' },
  { slug: 'masonry-civil-tiling', label: 'Masonry, Tiling & Civil' },
];

export default function EmployersPage() {
  const [organizationName, setOrganizationName] = useState('');
  const [organizationType, setOrganizationType] = useState<'employer' | 'contractor' | 'vocational_institute' | 'recruitment_agency'>('employer');
  const [contactName, setContactName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [district, setDistrict] = useState('Colombo');
  const [hiringTrades, setHiringTrades] = useState<string[]>(['electrical-industrial-wiring']);
  const [hiringVolume, setHiringVolume] = useState('1-5 technicians');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedId, setSubmittedId] = useState<number | null>(null);

  const toggleTrade = (slug: string) => {
    setHiringTrades((prev) =>
      prev.includes(slug) ? prev.filter((item) => item !== slug) : [...prev, slug]
    );
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const res = await apiFetch<{ status: boolean; inquiry_id?: number; message?: string }>(
        '/api/v1/employers/inquire',
        {
          method: 'POST',
          token: null,
          body: JSON.stringify({
            organization_name: organizationName.trim(),
            organization_type: organizationType,
            contact_name: contactName.trim(),
            email: email.trim(),
            phone: phone.trim() || undefined,
            district,
            hiring_trades: hiringTrades,
            hiring_volume: hiringVolume,
            notes: notes.trim() || undefined,
          }),
        }
      );
      setSubmittedId(res.inquiry_id ?? 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit inquiry right now.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-[#F7F6F2] py-14 lg:py-20">
      <div className="blu-container">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Left Narrative */}
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#0055FF]">
              For Employers &amp; Institutes
            </p>
            <h1 className="mt-3 font-display text-3xl font-bold leading-[1.08] tracking-[-0.035em] text-[#111318] sm:text-5xl">
              Hire verified skilled professionals across Sri Lanka.
            </h1>
            <p className="mt-5 text-[15.5px] leading-relaxed text-[#525866]">
              Company Profiles, domestic skilled job postings, verified employment affiliations,
              and talent discovery are live on Blu. Create your organization page immediately or
              contact our Colombo partnerships team for vocational cohort onboarding.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/companies/register"
                className="inline-flex items-center gap-2 rounded-full bg-[#0055FF] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0044CC]"
              >
                Register Company Now
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/employer/dashboard"
                className="inline-flex items-center gap-2 rounded-full border border-[#D2D2D7] bg-white px-5 py-2.5 text-sm font-semibold text-[#111318] transition hover:border-[#111318]"
              >
                Employer Dashboard
              </Link>
            </div>

            <div className="mt-8 space-y-4">
              <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5">
                <div className="flex items-center gap-2.5 font-display text-sm font-bold text-[#111318]">
                  <Building2 className="h-4 w-4 text-[#0055FF]" />
                  Employers &amp; Engineering Contractors
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#525866]">
                  Ideal for MEP firms, solar EPCs, hotel engineering teams, construction groups,
                  and automotive workshops hiring NVQ-qualified specialists.
                </p>
              </div>
              <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5">
                <div className="flex items-center gap-2.5 font-display text-sm font-bold text-[#111318]">
                  <GraduationCap className="h-4 w-4 text-[#0055FF]" />
                  Vocational Institutes &amp; Academies
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#525866]">
                  Partner with Blu to help VTA, NAITA, CGTTI, DTET, SLGTI, and private NVQ
                  graduates publish verified portfolios and digital Blu Cards.
                </p>
              </div>
              <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5">
                <div className="flex items-center gap-2.5 font-display text-sm font-bold text-[#111318]">
                  <ShieldCheck className="h-4 w-4 text-[#0055FF]" />
                  Transparent Verification Standards
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#525866]">
                  Blu clearly separates Blu-verified identity and qualifications from self-declared
                  claims so hiring teams evaluate talent with clarity.
                </p>
              </div>
            </div>
          </div>

          {/* Right Inquiry Form */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-[#E5E7EB] bg-white p-7 sm:p-10">
              {submittedId ? (
                <div className="py-10 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                    <CheckCircle2 className="h-7 w-7" />
                  </div>
                  <h2 className="mt-5 font-display text-2xl font-bold text-[#111318]">
                    Organization inquiry received
                  </h2>
                  <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#525866]">
                    Reference #{submittedId}. Our Colombo partnerships team will reach out to{' '}
                    <span className="font-semibold text-[#111318]">{email}</span> shortly. You can
                    also register your Company Profile immediately to start recruiting.
                  </p>
                  <div className="mt-7 flex flex-wrap justify-center gap-3">
                    <Link href="/companies/register" className="blu-btn-primary">
                      Register Company Profile
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmittedId(null);
                        setOrganizationName('');
                        setContactName('');
                        setEmail('');
                        setPhone('');
                        setNotes('');
                      }}
                      className="blu-btn-outline"
                    >
                      Submit another inquiry
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <h2 className="font-display text-xl font-bold text-[#111318]">
                      Register Employer or Institute Interest
                    </h2>
                    <p className="mt-1 text-xs text-[#6E6E73]">
                      Zero fees during early access. Domestic Sri Lankan recruitment prioritized first.
                    </p>
                  </div>

                  {error && (
                    <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
                      {error}
                    </div>
                  )}

                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block">
                      <span className="text-xs font-semibold text-[#111318]">Organization Name *</span>
                      <input
                        type="text"
                        required
                        value={organizationName}
                        onChange={(e) => setOrganizationName(e.target.value)}
                        placeholder="e.g. Ceylon MEP Engineering (Pvt) Ltd"
                        className="blu-input mt-1.5"
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs font-semibold text-[#111318]">Organization Type *</span>
                      <select
                        value={organizationType}
                        onChange={(e) => setOrganizationType(e.target.value as typeof organizationType)}
                        className="blu-input mt-1.5"
                      >
                        <option value="employer">Employer / Company</option>
                        <option value="contractor">Engineering / Construction Contractor</option>
                        <option value="vocational_institute">Vocational Training Institute</option>
                        <option value="recruitment_agency">Licensed Recruitment Agency</option>
                      </select>
                    </label>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block">
                      <span className="text-xs font-semibold text-[#111318]">Contact Person *</span>
                      <input
                        type="text"
                        required
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        placeholder="Full name"
                        className="blu-input mt-1.5"
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs font-semibold text-[#111318]">Work Email *</span>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="hr@company.lk"
                        className="blu-input mt-1.5"
                      />
                    </label>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-3">
                    <label className="block">
                      <span className="text-xs font-semibold text-[#111318]">Phone / WhatsApp</span>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+94 77 000 0000"
                        className="blu-input mt-1.5"
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs font-semibold text-[#111318]">Primary District</span>
                      <select
                        value={district}
                        onChange={(e) => setDistrict(e.target.value)}
                        className="blu-input mt-1.5"
                      >
                        {DISTRICTS.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="block">
                      <span className="text-xs font-semibold text-[#111318]">Typical Hiring Need</span>
                      <select
                        value={hiringVolume}
                        onChange={(e) => setHiringVolume(e.target.value)}
                        className="blu-input mt-1.5"
                      >
                        <option value="1-5 technicians">1-5 technicians</option>
                        <option value="5-15 technicians">5-15 technicians</option>
                        <option value="15+ technicians">15+ technicians</option>
                        <option value="Graduate cohort">Vocational graduate cohort</option>
                      </select>
                    </label>
                  </div>

                  <div>
                    <span className="text-xs font-semibold text-[#111318]">
                      Skilled Trades of Interest
                    </span>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {TRADE_OPTIONS.map((t) => {
                        const active = hiringTrades.includes(t.slug);
                        return (
                          <button
                            key={t.slug}
                            type="button"
                            onClick={() => toggleTrade(t.slug)}
                            className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                              active
                                ? 'border-[#0055FF] bg-[#0055FF] text-white'
                                : 'border-[#E5E7EB] bg-[#F7F6F2] text-[#111318] hover:border-[#111318]'
                            }`}
                          >
                            {t.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <label className="block">
                    <span className="text-xs font-semibold text-[#111318]">
                      Requirements or Partnership Notes
                    </span>
                    <textarea
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Share NVQ levels, districts, or cohort dates you are planning for..."
                      className="blu-input mt-1.5"
                    />
                  </label>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#111318] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#0055FF] disabled:opacity-60"
                  >
                    {submitting ? 'Submitting...' : 'Submit Employer Inquiry'}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
