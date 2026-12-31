'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Building2,
  CalendarCheck,
  CheckCircle2,
  ClipboardCheck,
  CreditCard,
  ShieldCheck,
  Smartphone,
  Users,
} from 'lucide-react';
import { apiFetch } from '@/lib/api';

const onboardingSteps = [
  {
    step: 'Step 1',
    title: 'Submit your company profile',
    desc: 'Share your service categories, team size, coverage districts, and registration details below.',
  },
  {
    step: 'Step 2',
    title: 'Verification within 48 hours',
    desc: 'Our Colombo partner team verifies your business registration (BRN), technician NICs, and trade certificates.',
  },
  {
    step: 'Step 3',
    title: 'Catalog & slot configuration',
    desc: 'We configure your standardized LKR service pricing, operating zones, and weekly team availability.',
  },
  {
    step: 'Step 4',
    title: 'Go live on Blu Customer & Worker Apps',
    desc: 'Receive confirmed bookings immediately and track completed jobs, ratings, and payouts in real time.',
  },
];

const partnerFaqs = [
  {
    q: 'Is there a monthly subscription or upfront listing fee?',
    a: 'No. Applying and listing your approved services on Blu is free. You earn directly from completed customer bookings with transparent settlement records.',
  },
  {
    q: 'How are payments settled for partner crews?',
    a: 'Customers pay via PayHere (card or LankaQR) after job submission/completion or pay in cash directly on site. Online settlements are tracked clearly in your earnings ledger.',
  },
  {
    q: 'What verification documents are required?',
    a: 'We verify Business Registration (BRN) for companies and Tier-1 NIC plus selfie verification for every technician attending customer homes. NVQ or trade certificates earn higher Trust Score badges.',
  },
  {
    q: 'Which districts in Sri Lanka can apply?',
    a: 'We actively onboard crews across Colombo, Gampaha, Kalutara, Kandy, Galle, Negombo, Matara, and Kurunegala.',
  },
];

export default function PartnerPage() {
  const [form, setForm] = useState({
    business_name: '',
    brn: '',
    contact_name: '',
    contact_role: '',
    email: '',
    contact_number: '',
    service_categories: '',
    team_size: '2-5',
    operating_areas: '',
    years_in_business: '',
    equipment_ready: 'Yes, fully equipped',
    website_url: '',
    message: '',
    consent: false,
  });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.consent) {
      setError('Please confirm that your details are accurate and ready for verification.');
      return;
    }
    setSubmitting(true);
    setError('');
    setSuccess('');

    const combinedMessage = [
      form.brn ? `BRN / Reg No: ${form.brn}` : null,
      form.contact_role ? `Role: ${form.contact_role}` : null,
      `Tools & Equipment: ${form.equipment_ready}`,
      form.message ? `\nNotes:\n${form.message}` : null,
    ]
      .filter(Boolean)
      .join('\n');

    try {
      const res = await apiFetch<{ message?: string }>('/api/web/partner-apply', {
        method: 'POST',
        body: JSON.stringify({
          business_name: form.business_name,
          contact_name: form.contact_name,
          email: form.email,
          contact_number: form.contact_number,
          service_categories: form.service_categories,
          team_size: form.team_size,
          operating_areas: form.operating_areas,
          years_in_business: form.years_in_business ? Number(form.years_in_business) : undefined,
          website_url: form.website_url || undefined,
          message: combinedMessage,
        }),
      });
      setSuccess(
        res.message ||
          'Your partnership application has been received. Our Colombo onboarding team will contact you within 2 working days.'
      );
      setForm({
        business_name: '',
        brn: '',
        contact_name: '',
        contact_role: '',
        email: '',
        contact_number: '',
        service_categories: '',
        team_size: '2-5',
        operating_areas: '',
        years_in_business: '',
        equipment_ready: 'Yes, fully equipped',
        website_url: '',
        message: '',
        consent: false,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Please review your details and try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-white">
      {/* Top Partner Overview Hero */}
      <section className="border-b border-blu-border bg-white py-12 lg:py-16">
        <div className="blu-container grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-blu-electric">
              Blu Business Partnerships
            </p>
            <h1 className="mt-3 text-4xl font-extrabold leading-[1.08] tracking-[-0.03em] text-blu-charcoal sm:text-5xl">
              Grow your service company with verified Sri Lankan bookings.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-blu-inkSecondary">
              Partner with Blu if you manage a home maintenance team, cleaning company, AC &amp;
              electrical crew, facility agency, or specialist trade group. We supply high-intent
              bookings, structured slot scheduling, verified reviews, and transparent settlements.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <a href="#apply" className="blu-btn-primary !px-6 !py-3">
                Apply as a Partner
              </a>
              <Link href="/sign-up?role=worker" className="blu-btn-outline !px-6 !py-3">
                Independent Worker? Sign up here
              </Link>
            </div>
          </div>

          <div className="overflow-hidden rounded-3xl bg-blu-iceSubtle aspect-[16/10] lg:col-span-5">
            <img
              src="/images/editorial/indoor_lighting_installation_1.png"
              alt="Blu partner crew"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Why Partner Pillars */}
      <section className="bg-blu-iceSubtle py-14 border-b border-blu-border">
        <div className="blu-container">
          <h2 className="text-3xl font-extrabold text-blu-charcoal">What Blu partners receive</h2>
          <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: CalendarCheck,
                title: 'Confirmed Slot Bookings',
                body: 'Receive residential and commercial requests matched to your exact service zones and technician schedules.',
              },
              {
                icon: ShieldCheck,
                title: 'Tiered Trust & Verification',
                body: 'Display Tier-1 to Tier-3 verified badges backed by NIC, business registration, and NVQ trade checks.',
              },
              {
                icon: CreditCard,
                title: 'Zero Upfront Listing Fees',
                body: 'No monthly retainer required. Settle via PayHere or cash with clear per-job earnings tracking.',
              },
              {
                icon: Smartphone,
                title: 'Dedicated Blu Worker App',
                body: 'Dispatch jobs, manage weekly availability, upload service proofs, and monitor payouts on iOS and Android.',
              },
              {
                icon: Building2,
                title: 'Commercial & Recurring Accounts',
                body: 'Access recurring home upkeep plans, apartment maintenance visits, and corporate facility requests.',
              },
              {
                icon: Users,
                title: 'Free Pro Business Tools',
                body: 'Includes Blu Business Card, Pro Portfolio, LKR Invoice & Quotation builder, and 16 trade estimators.',
              },
            ].map((item) => (
              <div key={item.title} className="rounded-2xl border border-blu-border bg-white p-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blu-electric/10 text-blu-electric">
                  <item.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-blu-charcoal">{item.title}</h3>
                <p className="mt-1.5 text-base leading-relaxed text-blu-inkSecondary">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4-Step Onboarding Timeline */}
      <section className="blu-container py-16 border-b border-blu-border">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-blu-electric">
            How Onboarding Works
          </p>
          <h2 className="mt-2 text-3xl font-extrabold text-blu-charcoal sm:text-3xl">
            From application to live bookings in 4 clear steps
          </h2>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {onboardingSteps.map((s) => (
            <div key={s.step} className="rounded-2xl border border-blu-border bg-white p-6">
              <span className="inline-block rounded-lg bg-blu-charcoal px-2.5 py-1 text-xs font-bold text-white">
                {s.step}
              </span>
              <h3 className="mt-4 text-base font-bold text-blu-charcoal">{s.title}</h3>
              <p className="mt-1.5 text-base leading-relaxed text-blu-inkSecondary">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Application Form + Partner Standards Sidebar */}
      <section id="apply" className="blu-container py-16">
        <div className="grid items-start gap-10 lg:grid-cols-12">
          {/* Detailed Form */}
          <div className="rounded-3xl border border-blu-border bg-white p-7 sm:p-10 shadow-blu-soft lg:col-span-8">
            <h2 className="text-3xl font-extrabold text-blu-charcoal">Partner Application Form</h2>
            <p className="mt-1 text-sm text-blu-inkMuted">
              Complete all required fields below. Our partner onboarding manager reviews every
              submission within 2 working days.
            </p>

            {success && (
              <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-800">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
                <span>{success}</span>
              </div>
            )}
            {error && (
              <div className="mt-6 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-7 grid gap-5 sm:grid-cols-2">
              <div>
                <label className="text-sm font-bold text-blu-charcoal">Business / Company Name *</label>
                <input
                  required
                  value={form.business_name}
                  onChange={(e) => setForm({ ...form, business_name: e.target.value })}
                  className="blu-input mt-1.5"
                  placeholder="Colombo CoolCare Pvt Ltd"
                />
              </div>
              <div>
                <label className="text-sm font-bold text-blu-charcoal">
                  Business Registration No. (BRN)
                </label>
                <input
                  value={form.brn}
                  onChange={(e) => setForm({ ...form, brn: e.target.value })}
                  className="blu-input mt-1.5"
                  placeholder="PV 00123456 (Optional for sole traders)"
                />
              </div>
              <div>
                <label className="text-sm font-bold text-blu-charcoal">Primary Contact Person *</label>
                <input
                  required
                  value={form.contact_name}
                  onChange={(e) => setForm({ ...form, contact_name: e.target.value })}
                  className="blu-input mt-1.5"
                  placeholder="Full name"
                />
              </div>
              <div>
                <label className="text-sm font-bold text-blu-charcoal">Role / Designation</label>
                <input
                  value={form.contact_role}
                  onChange={(e) => setForm({ ...form, contact_role: e.target.value })}
                  className="blu-input mt-1.5"
                  placeholder="Operations Manager / Founder"
                />
              </div>
              <div>
                <label className="text-sm font-bold text-blu-charcoal">Business Email *</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="blu-input mt-1.5"
                  placeholder="operations@company.lk"
                />
              </div>
              <div>
                <label className="text-sm font-bold text-blu-charcoal">Phone / WhatsApp *</label>
                <input
                  required
                  value={form.contact_number}
                  onChange={(e) => setForm({ ...form, contact_number: e.target.value })}
                  className="blu-input mt-1.5"
                  placeholder="+94 77 000 0000"
                />
              </div>
              <div>
                <label className="text-sm font-bold text-blu-charcoal">Service Categories *</label>
                <input
                  required
                  value={form.service_categories}
                  onChange={(e) => setForm({ ...form, service_categories: e.target.value })}
                  className="blu-input mt-1.5"
                  placeholder="AC Servicing, Plumbing, Electrical, Deep Cleaning"
                />
              </div>
              <div>
                <label className="text-sm font-bold text-blu-charcoal">Active Team Size *</label>
                <select
                  value={form.team_size}
                  onChange={(e) => setForm({ ...form, team_size: e.target.value })}
                  className="blu-input mt-1.5"
                >
                  <option value="2-5">2 to 5 technicians</option>
                  <option value="6-15">6 to 15 technicians</option>
                  <option value="16-50">16 to 50 technicians</option>
                  <option value="51+">51+ technicians</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-bold text-blu-charcoal">Operating Districts *</label>
                <input
                  required
                  value={form.operating_areas}
                  onChange={(e) => setForm({ ...form, operating_areas: e.target.value })}
                  className="blu-input mt-1.5"
                  placeholder="Colombo 01-15, Dehiwala, Gampaha, Kandy"
                />
              </div>
              <div>
                <label className="text-sm font-bold text-blu-charcoal">Years in Operation</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={form.years_in_business}
                  onChange={(e) => setForm({ ...form, years_in_business: e.target.value })}
                  className="blu-input mt-1.5"
                  placeholder="e.g. 4"
                />
              </div>
              <div>
                <label className="text-sm font-bold text-blu-charcoal">Tools &amp; Transport Readiness</label>
                <select
                  value={form.equipment_ready}
                  onChange={(e) => setForm({ ...form, equipment_ready: e.target.value })}
                  className="blu-input mt-1.5"
                >
                  <option>Yes, fully equipped</option>
                  <option>Equipped for standard jobs</option>
                  <option>Customer supplies heavy materials</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-bold text-blu-charcoal">Website or Facebook Page</label>
                <input
                  type="url"
                  value={form.website_url}
                  onChange={(e) => setForm({ ...form, website_url: e.target.value })}
                  className="blu-input mt-1.5"
                  placeholder="https://yourcompany.lk"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-sm font-bold text-blu-charcoal">
                  Certifications, Trade Licenses &amp; Additional Notes
                </label>
                <textarea
                  rows={4}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="blu-input mt-1.5"
                  placeholder="Mention NVQ qualifications, warranty policies, typical crew dispatch times, or questions for our onboarding team..."
                />
              </div>

              <div className="sm:col-span-2">
                <label className="flex items-start gap-2.5 text-xs text-blu-inkSecondary">
                  <input
                    type="checkbox"
                    checked={form.consent}
                    onChange={(e) => setForm({ ...form, consent: e.target.checked })}
                    className="mt-0.5 h-4 w-4 rounded accent-blu-electric"
                  />
                  <span>
                    I confirm our team is ready to complete Blu identity verification (NIC &amp;
                    business checks) and adhere to upfront LKR pricing standards.
                  </span>
                </label>
              </div>

              <div className="sm:col-span-2 pt-2">
                <button type="submit" disabled={submitting} className="blu-btn-primary w-full !py-3.5">
                  {submitting ? 'Submitting Application...' : 'Submit Partnership Application'}
                </button>
              </div>
            </form>
          </div>

          {/* Partner Standards + FAQ Sidebar */}
          <aside className="space-y-6 lg:col-span-4">
            <div className="rounded-3xl border border-blu-border bg-blu-charcoal p-7 text-white">
              <ClipboardCheck className="h-6 w-6 text-blu-sky" />
              <h3 className="mt-3 text-lg font-bold">Partner Requirements</h3>
              <ul className="mt-4 space-y-2.5 text-sm text-blu-darkSecondary">
                <li>1. Valid Sri Lankan NIC for every attending technician</li>
                <li>2. Active phone / WhatsApp for dispatch confirmation</li>
                <li>3. Clear upfront rate card before starting extra work</li>
                <li>4. Consistent punctuality and clean job sign-off</li>
              </ul>
              <div className="mt-6 border-t border-white/10 pt-5 text-xs text-blu-darkMuted">
                Need to speak with partner onboarding directly?{' '}
                <Link href="/contact" className="font-semibold text-blu-sky hover:underline">
                  Contact our Colombo office
                </Link>
              </div>
            </div>

            <div className="rounded-3xl border border-blu-border bg-blu-iceSubtle p-7">
              <h3 className="text-base font-bold text-blu-charcoal">Partnership FAQ</h3>
              <div className="mt-4 divide-y divide-blu-border">
                {partnerFaqs.map((item) => (
                  <details key={item.q} className="group py-3.5 first:pt-0 last:pb-0">
                    <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-semibold text-blu-charcoal">
                      {item.q}
                      <span className="ml-2 text-blu-inkMuted group-open:rotate-45">+</span>
                    </summary>
                    <p className="mt-2 text-xs leading-relaxed text-blu-inkSecondary">{item.a}</p>
                  </details>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
