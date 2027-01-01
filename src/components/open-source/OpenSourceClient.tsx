'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useT } from '@/lib/i18n';
import {
  ArrowUpRight,
  CheckCircle2,
  Code2,
  GitBranch,
  Loader2,
  Send,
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

export function OpenSourceCommunitySection() {
  const tx = useT();
  const { user } = useAuth();

  const [roadmap, setRoadmap] = useState<PublicRoadmapItem[]>([]);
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

  // Load community roadmap in the background so /tools renders instantaneously.
  useEffect(() => {
    let active = true;
    apiFetch<{ data?: PublicRoadmapItem[] }>(
      '/api/v1/open-source/tool-requests/public-roadmap',
      { token: null }
    )
      .then((res) => {
        if (active && Array.isArray(res.data)) {
          setRoadmap(res.data);
        }
      })
      .catch(() => {
        // Non-blocking fallback if roadmap endpoint is unavailable
      });
    return () => {
      active = false;
    };
  }, []);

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
    <section id="open-source" className="mt-14 scroll-mt-24 space-y-8 border-t border-blu-border pt-12">
      {/* Live Community Roadmap (when admin has promoted items to planned/building/shipped) */}
      {roadmap.length > 0 && (
        <div className="rounded-panel border border-blu-border bg-blu-warm/60 p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="blu-eyebrow">{tx('Open Source Community Roadmap')}</p>
              <h2 className="mt-1.5 font-display text-2xl font-extrabold text-blu-ink">
                {tx('Tools Requested by BLU Workers')}
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-blu-electric ring-1 ring-blu-border">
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
                  className="flex flex-col justify-between rounded-card border border-blu-border bg-white p-4"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${badge.cls}`}
                      >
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
        </div>
      )}

      {/* Request an Open Source Tool Form */}
      <div
        id="request-tool"
        className="scroll-mt-24 overflow-hidden rounded-panel border border-blu-border bg-white shadow-blu-soft"
      >
        <div className="grid lg:grid-cols-12">
          {/* Left Pitch Panel */}
          <div className="flex flex-col justify-between bg-blu-charcoal p-7 text-white sm:p-10 lg:col-span-5">
            <div>
              <p className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.18em] text-blu-sky">
                <Code2 className="h-4 w-4 text-blu-sky" aria-hidden="true" />
                {tx('BLU Open Source · Built With the Community')}
              </p>
              <h2 className="mt-3 font-display text-2xl font-extrabold leading-tight tracking-[-0.03em] text-white sm:text-3xl">
                {tx('Need an open-source tool built for your trade?')}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-blu-darkSecondary">
                {tx('We are building open-source tools usable for free by the entire BLU Worker community. Send us a message with any calculator, PDF form, or field utility you need and our team will review it directly in the BLU admin queue.')}
              </p>

              <ul className="mt-6 space-y-3 text-xs text-blu-darkInk">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blu-sky" aria-hidden="true" />
                  <span>{tx('Free to use by every tradesperson and apprentice on BLU')}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blu-sky" aria-hidden="true" />
                  <span>{tx('Built mobile-first for Sri Lankan job sites with WhatsApp & PDF exports')}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blu-sky" aria-hidden="true" />
                  <span>{tx('Reviewed directly by the BLU engineering team so top worker ideas ship fast')}</span>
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
                  <p
                    role="alert"
                    className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700"
                  >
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
      </div>
    </section>
  );
}
