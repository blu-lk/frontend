'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useT } from '@/lib/i18n';
import {
  ArrowRight,
  ArrowUpRight,
  Cable,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  Code2,
  Droplets,
  GitBranch,
  Layers,
  Loader2,
  Receipt,
  Send,
  ShieldCheck,
  Snowflake,
  Sun,
  Users,
  Wrench,
} from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/lib/auth';

export interface PublicRoadmapItem {
  id: number;
  tool_title: string;
  trade_category?: string | null;
  status: 'planned' | 'building' | 'shipped' | string;
  github_url?: string | null;
  tool_url?: string | null;
  created_at?: string | null;
}

const OPEN_SOURCE_LIVE_TOOLS = [
  {
    href: '/tools/studio',
    name: 'Before & After Visual Studio',
    trade: 'All Trades',
    desc: 'Interactive touch slider, Side-by-Side & Stacked HD proof-of-work exports, and WhatsApp trade promo posters.',
    icon: Layers,
  },
  {
    href: '/tools/business',
    name: 'LKR Invoices & Quotations',
    trade: 'Contractors & Crews',
    desc: 'Downloadable A4 quotation and invoice PDFs with Sri Lankan bank details, line units, and WhatsApp quote share.',
    icon: Receipt,
  },
  {
    href: '/tools/crew',
    name: 'Crew Daily Wage & Job Profit Tracker',
    trade: 'Baas & Site Leads',
    desc: 'Track daily attendance (0.5-day steps), cash advances paid, site costs, net wages due, and job profit.',
    icon: Users,
  },
  {
    href: '/tools/estimate',
    name: '16 Sri Lankan Trade Estimators',
    trade: 'Masonry, Tiling, Welding, Roofing',
    desc: 'Concrete 1:2:4 (50kg cement bags + 100 cu.ft sand & metal cubes), plaster, blocks, roofing sheets & steel bars.',
    icon: Calculator,
  },
  {
    href: '/tools/hvac',
    name: 'AC BTU, Copper Pipe & Breaker Sizer',
    trade: 'HVAC & AC Techs',
    desc: 'Sri Lankan tropical BTU load, Inverter AC sizing, liquid/suction copper lines, MCB spec & CEB monthly cost.',
    icon: Snowflake,
  },
  {
    href: '/tools/plumbing',
    name: 'Plumbing Pipe, Tank & Pump Sizer',
    trade: 'Plumbing & MEP',
    desc: 'Standard Sri Lankan PE overhead tank size, booster pump HP, Total Dynamic Head, and PPR/uPVC pipe sizing.',
    icon: Droplets,
  },
  {
    href: '/tools/wire-sizing',
    name: 'BS 7671 Wire Gauge & MCB Sizer',
    trade: 'Electrical',
    desc: '230V 1-Phase and 400V 3-Phase copper cable ampacity, breaker rating, conduit size, and voltage drop.',
    icon: Cable,
  },
  {
    href: '/tools/solar',
    name: 'Solar PV & CEB Net-Metering Sizer',
    trade: 'Solar PV',
    desc: 'Rooftop solar kWp sizing, panel count, inverter phase check, roof area, and Sri Lanka LKR budget band.',
    icon: Sun,
  },
  {
    href: '/tools/warranty',
    name: 'Signed Job Warranty Certificate',
    trade: 'All Trades',
    desc: 'Dual touch-signature A4 completion and warranty PDF ready to send to clients directly on WhatsApp.',
    icon: ShieldCheck,
  },
  {
    href: '/tools/handover',
    name: 'Site Inspection & Handover Checklists',
    trade: 'Electrical, HVAC, Solar, Plumbing, Masonry, Welding',
    desc: 'Commissioning checklists with test readings, client sign-off, and A4 print / WhatsApp export.',
    icon: ClipboardCheck,
  },
];

const TRADE_OPTIONS = [
  'All Trades / General Workers',
  'Electrical & Industrial Wiring',
  'HVAC & Refrigeration',
  'Solar PV & Renewable Energy',
  'Plumbing & MEP Systems',
  'Masonry, Tiling & Civil Works',
  'Welding & Metal Fabrication',
  'Carpentry, Joinery & Aluminium',
  'Painting & Waterproofing',
  'Automotive & Heavy Machinery',
  'Electronics & Appliance Repair',
  'Contractors & Site Supervisors',
  'Developers / Open Source Contributor',
];

const STATUS_BADGE: Record<string, { label: string; cls: string }> = {
  planned: { label: 'Planned', cls: 'border-blu-borderStrong bg-blu-ice text-blu-electric' },
  building: { label: 'In Progress', cls: 'border-amber-200 bg-amber-50 text-amber-800' },
  shipped: { label: 'Live & Open', cls: 'border-emerald-200 bg-emerald-50 text-emerald-800' },
};

export function OpenSourceClient({ roadmap }: { roadmap: PublicRoadmapItem[] }) {
  const tx = useT();
  const { user } = useAuth();

  const [requesterName, setRequesterName] = useState('');
  const [requesterPhone, setRequesterPhone] = useState('');
  const [requesterEmail, setRequesterEmail] = useState('');
  const [tradeCategory, setTradeCategory] = useState(TRADE_OPTIONS[0]);
  const [toolTitle, setToolTitle] = useState('');
  const [problemDescription, setProblemDescription] = useState('');
  const [useCase, setUseCase] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedRef, setSubmittedRef] = useState<{ id: number; title: string } | null>(null);

  useEffect(() => {
    if (!user) return;
    setRequesterName((prev) =>
      prev || [user.first_name, user.last_name].filter(Boolean).join(' ').trim() || user.display_name || ''
    );
    setRequesterEmail((prev) => prev || user.email || '');
    setRequesterPhone((prev) => prev || user.contact_number || '');
  }, [user]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (!requesterName.trim()) {
      setError(tx('Please enter your name.'));
      return;
    }
    if (!requesterPhone.trim() && !requesterEmail.trim()) {
      setError(tx('Please provide either a WhatsApp/phone number or an email address so we can follow up.'));
      return;
    }
    if (toolTitle.trim().length < 3) {
      setError(tx('Please enter a short name for the tool you want built.'));
      return;
    }
    if (problemDescription.trim().length < 10) {
      setError(tx('Please describe what the tool should do on site (at least 10 characters).'));
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch<{
        status: boolean;
        message?: string;
        data?: { id: number; tool_title: string };
      }>('/api/v1/open-source/tool-requests', {
        method: 'POST',
        body: JSON.stringify({
          requester_name: requesterName.trim(),
          requester_phone: requesterPhone.trim() || null,
          requester_email: requesterEmail.trim() || null,
          trade_category: tradeCategory,
          tool_title: toolTitle.trim(),
          problem_description: problemDescription.trim(),
          use_case: useCase.trim() || null,
        }),
      });
      setSubmittedRef({
        id: res.data?.id ?? 0,
        title: res.data?.tool_title || toolTitle.trim(),
      });
      setToolTitle('');
      setProblemDescription('');
      setUseCase('');
    } catch (err) {
      setError(err instanceof Error ? err.message : tx('Could not submit your tool request. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-16">
      {/* SECTION 1: Live Open-Source Community Tools Grid */}
      <section>
        <div className="flex flex-col justify-between gap-4 border-b border-blu-border pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="blu-eyebrow blu-peak-rule">{tx('Live & Usable Today')}</p>
            <h2 className="mt-2 font-display text-2xl font-extrabold tracking-[-0.03em] text-blu-ink sm:text-3xl">
              {tx('Open Tools Built for the BLU Worker Community')}
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-blu-inkSecondary">
              {tx('Every utility runs directly in your phone or desktop browser, supports Sri Lankan LKR and local site standards, and stays free for skilled workers.')}
            </p>
          </div>
          <Link
            href="/tools"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-blu-borderStrong bg-white px-4 py-2 text-xs font-semibold text-blu-ink transition-colors hover:border-blu-electric hover:text-blu-electric"
          >
            <Wrench className="h-3.5 w-3.5 text-blu-electric" aria-hidden="true" />
            {tx('Open Full 19-Tool Suite')}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {OPEN_SOURCE_LIVE_TOOLS.map((tool) => (
            <Link
              key={tool.href}
              href={tool.href}
              className="group flex flex-col justify-between rounded-2xl border border-blu-border bg-white p-5 transition-[border-color,transform] duration-150 hover:border-blu-electric active:scale-[0.99]"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blu-charcoal text-white transition-colors group-hover:bg-blu-electric">
                    <tool.icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <span className="rounded-full bg-blu-ice px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-blu-electric">
                    {tx(tool.trade)}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-base font-bold text-blu-ink group-hover:text-blu-electric">
                  {tx(tool.name)}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-blu-inkSecondary">
                  {tx(tool.desc)}
                </p>
              </div>
              <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-blu-electric">
                {tx('Launch tool free')}
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* SECTION 2: Community Roadmap (Only populated from real admin-promoted requests) */}
      {roadmap.length > 0 && (
        <section className="rounded-panel border border-blu-border bg-white p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="blu-eyebrow">{tx('Community-Requested Roadmap')}</p>
              <h2 className="mt-1.5 font-display text-2xl font-extrabold text-blu-ink">
                {tx('Tools Requested by BLU Workers')}
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blu-ice px-3 py-1 text-xs font-semibold text-blu-electric">
              <GitBranch className="h-3.5 w-3.5" aria-hidden="true" />
              {tx('{0} active community items', [roadmap.length])}
            </span>
          </div>

          <div className="mt-5 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {roadmap.map((item) => {
              const badge = STATUS_BADGE[item.status] || STATUS_BADGE.planned;
              return (
                <div
                  key={item.id}
                  className="flex flex-col justify-between rounded-card border border-blu-border bg-blu-warm/50 p-4"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${badge.cls}`}>
                        {tx(badge.label)}
                      </span>
                      {item.trade_category && (
                        <span className="text-[11px] font-medium text-blu-inkMuted">
                          {tx(item.trade_category)}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-2.5 font-display text-sm font-bold text-blu-ink">
                      {item.tool_title}
                    </h3>
                  </div>

                  {(item.tool_url || item.github_url) && (
                    <div className="mt-3 flex flex-wrap gap-3 border-t border-blu-border/70 pt-3 text-xs font-semibold">
                      {item.tool_url && (
                        <Link
                          href={item.tool_url}
                          className="inline-flex items-center gap-1 text-blu-electric hover:underline"
                        >
                          {tx('Open Tool')}
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      )}
                      {item.github_url && (
                        <a
                          href={item.github_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-blu-inkSecondary hover:text-blu-ink hover:underline"
                        >
                          <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                          {tx('Source')}
                        </a>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* SECTION 3: Request an Open Source Tool Form */}
      <section
        id="request-tool"
        className="scroll-mt-24 overflow-hidden rounded-panel border border-blu-border bg-white shadow-blu-soft"
      >
        <div className="grid lg:grid-cols-12">
          {/* Left Pitch Panel */}
          <div className="flex flex-col justify-between bg-blu-charcoal p-7 text-white sm:p-10 lg:col-span-5">
            <div>
              <p className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.18em] text-blu-sky">
                <Code2 className="h-4 w-4 text-blu-sky" aria-hidden="true" />
                {tx('Community Tool Request')}
              </p>
              <h2 className="mt-3 font-display text-2xl font-extrabold leading-tight tracking-[-0.03em] text-white sm:text-3xl">
                {tx('Need a specific tool built for your trade?')}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-blu-darkSecondary">
                {tx('Tell us what slows you down on site. Whether it is a specialized calculator, a Sinhala/Tamil PDF form, a material sheet, or a workshop utility, our team reviews every request directly and builds the highest-value tools openly for the whole BLU Worker community.')}
              </p>

              <ul className="mt-6 space-y-3 text-xs text-blu-darkInk">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blu-sky" aria-hidden="true" />
                  <span>{tx('Free to use by every tradesperson and apprentice on BLU')}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blu-sky" aria-hidden="true" />
                  <span>{tx('Built mobile-first for phones on Sri Lankan job sites with WhatsApp & PDF exports')}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blu-sky" aria-hidden="true" />
                  <span>{tx('Goes straight to the BLU engineering review queue so nothing gets lost')}</span>
                </li>
              </ul>
            </div>

            <div className="mt-8 rounded-2xl border border-white/15 bg-white/[0.05] p-4 text-xs text-blu-darkSecondary">
              <p className="font-semibold text-white">{tx('Example requests workers send us:')}</p>
              <p className="mt-1.5 leading-relaxed">
                {tx('“3-Phase load balancer sheet”, “Aluminium window frame cut-list calculator”, “Motorcycle & hybrid service log PDF”, “Ceiling gypsum & channel estimator”.')}
              </p>
            </div>
          </div>

          {/* Right Interactive Request Form */}
          <div className="p-7 sm:p-10 lg:col-span-7">
            {submittedRef ? (
              <div className="flex h-full flex-col items-start justify-center space-y-4 py-6" aria-live="polite">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200">
                  <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                </div>
                <div>
                  <p className="font-mono text-xs font-bold uppercase tracking-wider text-blu-electric">
                    {tx('Request #{0} Logged', [submittedRef.id])}
                  </p>
                  <h3 className="mt-1 font-display text-2xl font-extrabold text-blu-ink">
                    {tx('Thanks! We received your tool idea.')}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-blu-inkSecondary">
                    {tx('“{0}” has been sent straight to our Open Source Tool Requests queue for review. Once planned or built, it will be released free for the BLU Worker community.', [submittedRef.title])}
                  </p>
                </div>
                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setSubmittedRef(null)}
                    className="blu-btn-primary"
                  >
                    {tx('Request Another Tool')}
                  </button>
                  <Link href="/tools" className="blu-btn-outline">
                    {tx('Browse 19 Live Tools')}
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <h3 className="font-display text-lg font-extrabold text-blu-ink">
                    {tx('Send an Open Source Tool Request')}
                  </h3>
                  <p className="mt-0.5 text-xs text-blu-inkMuted">
                    {tx('No account required. Include your WhatsApp number or email so we can notify you when your tool ships.')}
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="os-req-name" className="text-xs font-semibold text-blu-ink">
                      {tx('Your Name *')}
                    </label>
                    <input
                      id="os-req-name"
                      type="text"
                      required
                      maxLength={120}
                      value={requesterName}
                      onChange={(e) => setRequesterName(e.target.value)}
                      placeholder={tx('e.g. Kamal Perera…')}
                      className="blu-input mt-1"
                    />
                  </div>
                  <div>
                    <label htmlFor="os-req-trade" className="text-xs font-semibold text-blu-ink">
                      {tx('Trade / Community Role')}
                    </label>
                    <select
                      id="os-req-trade"
                      value={tradeCategory}
                      onChange={(e) => setTradeCategory(e.target.value)}
                      className="blu-input mt-1"
                    >
                      {TRADE_OPTIONS.map((t) => (
                        <option key={t} value={t}>
                          {tx(t)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="os-req-phone" className="text-xs font-semibold text-blu-ink">
                      {tx('Phone / WhatsApp')}
                    </label>
                    <input
                      id="os-req-phone"
                      type="tel"
                      maxLength={40}
                      value={requesterPhone}
                      onChange={(e) => setRequesterPhone(e.target.value)}
                      placeholder="+94 77 123 4567"
                      className="blu-input mt-1"
                    />
                  </div>
                  <div>
                    <label htmlFor="os-req-email" className="text-xs font-semibold text-blu-ink">
                      {tx('Email Address')}
                    </label>
                    <input
                      id="os-req-email"
                      type="email"
                      maxLength={160}
                      value={requesterEmail}
                      onChange={(e) => setRequesterEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="blu-input mt-1"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="os-req-title" className="text-xs font-semibold text-blu-ink">
                    {tx('Tool Name or Idea *')}
                  </label>
                  <input
                    id="os-req-title"
                    type="text"
                    required
                    maxLength={180}
                    value={toolTitle}
                    onChange={(e) => setToolTitle(e.target.value)}
                    placeholder={tx('e.g. Aluminium Window Cut-List & Glass Size Calculator…')}
                    className="blu-input mt-1"
                  />
                </div>

                <div>
                  <label htmlFor="os-req-problem" className="text-xs font-semibold text-blu-ink">
                    {tx('What should this tool do? *')}
                  </label>
                  <textarea
                    id="os-req-problem"
                    rows={4}
                    required
                    maxLength={2500}
                    value={problemDescription}
                    onChange={(e) => setProblemDescription(e.target.value)}
                    placeholder={tx('Describe the daily job problem, what numbers/photos you enter, and what result or PDF/WhatsApp output you need…')}
                    className="blu-input mt-1"
                  />
                </div>

                <div>
                  <label htmlFor="os-req-usecase" className="text-xs font-semibold text-blu-ink">
                    {tx('Example Inputs, Units or Formula Notes (Optional)')}
                  </label>
                  <textarea
                    id="os-req-usecase"
                    rows={2}
                    maxLength={2000}
                    value={useCase}
                    onChange={(e) => setUseCase(e.target.value)}
                    placeholder={tx('e.g. Needs feet & inches, LKR pricing, Sinhala labels, or 20ft bar lengths…')}
                    className="blu-input mt-1"
                  />
                </div>

                {error && (
                  <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="blu-btn-primary w-full !py-3.5 sm:w-auto sm:px-8"
                >
                  {submitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Send className="h-4 w-4" aria-hidden="true" />
                  )}
                  {submitting ? tx('Sending Request…') : tx('Submit Open Source Tool Request')}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
