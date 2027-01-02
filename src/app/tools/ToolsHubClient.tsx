'use client';

import { useEffect, useState } from 'react';
import { useT } from '@/lib/i18n';
import Link from 'next/link';
import { ArrowRight, Code2, IdCard, Search, X } from 'lucide-react';
import { TOOL_SUITES, type ToolCategory } from '@/components/tools/ToolShell';
import { OpenSourceCommunitySection } from '@/components/open-source/OpenSourceClient';
import { apiFetch } from '@/lib/api';

const CATEGORY_TABS: { id: 'all' | ToolCategory; label: string }[] = [
  { id: 'all', label: 'All Free Tools' },
  { id: 'money', label: 'Quotes & Money' },
  { id: 'electrical', label: 'Electrical & Solar' },
  { id: 'hvac_plumbing', label: 'HVAC & Plumbing' },
  { id: 'site_math', label: 'Site Math & Estimators' },
  { id: 'docs_media', label: 'Photos, Cards & Docs' },
];

const CATEGORY_BADGE_LABELS: Record<ToolCategory, string> = {
  money: 'Quotes & Money',
  electrical: 'Electrical & Solar',
  hvac_plumbing: 'HVAC & Plumbing',
  site_math: 'Site Math',
  docs_media: 'Photos, Cards & Docs',
};

export function ToolsHubClient() {
  const tx = useT();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | ToolCategory>('all');
  const [disabledTools, setDisabledTools] = useState<string[]>([]);
  const q = query.trim().toLowerCase();

  useEffect(() => {
    let active = true;
    apiFetch<{ disabled_tools?: string[] }>('/api/v1/public/tools-config', { token: null })
      .then((res) => {
        if (active && Array.isArray(res.disabled_tools)) {
          setDisabledTools(res.disabled_tools);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const visibleSuites = TOOL_SUITES.filter(
    (s) => !s.secondary && !disabledTools.includes(s.id)
  );

  const matches = visibleSuites.filter((s) => {
    if (category !== 'all' && s.category !== category) return false;
    if (!q) return true;
    return (
      s.name.toLowerCase().includes(q) ||
      s.desc.toLowerCase().includes(q) ||
      s.id.includes(q) ||
      s.short.toLowerCase().includes(q)
    );
  });

  return (
    <div className="bg-blu-warm pb-20 text-blu-ink">
      {/* Clean Deep Navy Positioning Banner */}
      <section className="border-b border-white/10 bg-blu-charcoal py-14 text-white lg:py-16">
        <div className="blu-container">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-3xl">
              <p className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.2em] text-blu-sky">
                <Code2 className="h-4 w-4 text-blu-sky" aria-hidden="true" />
                {tx('Open Source for the BLU Worker Community')}
              </p>
              <h1 className="mt-3 font-display text-3xl font-extrabold tracking-[-0.035em] text-white sm:text-5xl">
                {tx('Free Trade Calculators & Field Tools.')}
              </h1>
              <p className="mt-3.5 max-w-2xl text-base leading-relaxed text-blu-darkSecondary">
                {tx('Alongside your free BLU professional profile, we build open-source browser tools for electricians, plumbers, HVAC techs, solar installers, masons, and contractors. Zero subscriptions, zero cloud lock-in, instant PNG/PDF/WhatsApp downloads.')}
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <a
                href="#request-tool"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-blu-electric px-6 py-3 text-sm font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-blu-electricHover active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-sky focus-visible:ring-offset-2 focus-visible:ring-offset-blu-charcoal"
              >
                <Code2 className="h-4 w-4" aria-hidden="true" />
                {tx('Request an Open-Source Tool')}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <Link
                href="/sign-up"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-white/25 bg-blu-charcoal3 px-6 py-3 text-sm font-semibold text-white transition-[border-color,background-color,transform] duration-150 hover:border-white/50 hover:bg-blu-charcoal2 active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-sky"
              >
                {tx('Create Free BLU Profile')}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="blu-container pt-8">
        {/* Elevated Search + Trade Task Category Bar */}
        <div className="blu-bento-card p-4 sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-sm">
              <Search
                className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-blu-inkMuted"
                aria-hidden="true"
              />
              <input
                type="text"
                name="q"
                autoComplete="off"
                aria-label={tx('Search BLU Trade Toolkit')}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={tx('Search: invoice, markup, slope, conduit, wire, solar…')}
                className="blu-input pl-11 pr-10"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label={tx('Clear search')}
                  className="absolute right-1.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-blu-inkMuted hover:bg-blu-warm hover:text-blu-ink"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5" role="group" aria-label={tx('Filter tools by job task')}>
              {CATEGORY_TABS.map((tab) => {
                const count =
                  tab.id === 'all'
                    ? visibleSuites.length
                    : visibleSuites.filter((s) => s.category === tab.id).length;
                const active = category === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCategory(tab.id)}
                    className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-[background-color,color,transform] duration-150 active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric ${
                      active
                        ? 'bg-blu-charcoal text-white shadow-xs'
                        : 'bg-blu-warm text-blu-inkSecondary hover:bg-blu-ice hover:text-blu-ink'
                    }`}
                  >
                    <span>{tx(tab.label)}</span>
                    <span
                      className={`tabular-nums text-[11px] ${
                        active ? 'text-blu-sky' : 'text-blu-inkMuted'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Empty Search State */}
        {matches.length === 0 ? (
          <div className="blu-bento-card mt-8 p-12 text-center">
            <p className="font-display text-lg font-bold text-blu-ink">
              {tx('No trade tools match “{0}”', [query])}
            </p>
            <p className="mt-1.5 text-sm text-blu-inkSecondary">
              {tx('Try searching for invoice, markup, conduit, slope, wire sizing, solar, crew wages, or card.')}
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setCategory('all');
              }}
              className="blu-btn-dark mt-5 !px-5 !py-2.5 !text-xs"
            >
              {tx('Show All Free Tools')}
            </button>
          </div>
        ) : (
          <section className="mt-7">
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {matches.map((suite) => (
                <Link
                  key={suite.id}
                  href={suite.href}
                  className="blu-bento-card blu-bento-card-interactive group flex flex-col justify-between p-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric focus-visible:ring-offset-2"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blu-charcoal text-white shadow-xs transition-colors duration-150 group-hover:bg-blu-electric">
                        <suite.icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <span className="rounded-full bg-blu-warm px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-wider text-blu-inkSecondary">
                        {tx(CATEGORY_BADGE_LABELS[suite.category])}
                      </span>
                    </div>

                    <h2 className="mt-5 font-display text-lg font-extrabold tracking-[-0.02em] text-blu-ink transition-colors duration-150 group-hover:text-blu-electric">
                      {tx(suite.name)}
                    </h2>
                    <p className="mt-1.5 text-xs leading-relaxed text-blu-inkSecondary sm:text-[13px]">
                      {tx(suite.desc)}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-blu-border/70 pt-3.5 text-xs font-semibold">
                    <span className="inline-flex items-center gap-1.5 text-emerald-700">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                      {tx('Free · Instant Download')}
                    </span>
                    <span className="inline-flex items-center gap-1 text-blu-electric">
                      {tx('Open tool')}
                      <ArrowRight
                        className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transform-none"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Compact BLU Profile Integration Banner */}
        <div className="blu-bento-card mt-10 flex flex-col justify-between gap-4 border-blu-electric/20 bg-blu-ice/75 p-5 sm:flex-row sm:items-center sm:p-6">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blu-electric text-white">
              <IdCard className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="font-display text-base font-bold text-blu-ink">
                {tx('Want your permanent blu.lk/in/ profile, QR Card & Portfolio?')}
              </p>
              <p className="mt-0.5 text-xs text-blu-inkSecondary">
                {tx('Every free BLU Professional Profile automatically syncs your portrait, verified NVQ badges, project gallery, and downloadable PDF CV.')}
              </p>
            </div>
          </div>
          <Link
            href="/dashboard"
            className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full bg-blu-charcoal px-5 py-2.5 text-xs font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-blu-electric active:scale-[0.97] motion-reduce:active:scale-100"
          >
            {tx('Open Professional Dashboard')}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {/* Merged BLU Open Source Community Mission, Live Roadmap & Tool Request Form */}
        <OpenSourceCommunitySection />

        {/* Visible AEO FAQ Section */}
        <section className="blu-tools-faq blu-bento-card mt-12 p-6 sm:p-8">
          <p className="blu-eyebrow">{tx('Toolkit & Open Source Quick Answers')}</p>
          <h2 className="mt-1.5 font-display text-2xl font-extrabold text-blu-ink">
            {tx('Frequently Asked Questions About BLU Open-Source Trade Tools')}
          </h2>
          <dl className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {[
              {
                q: tx('Are all BLU Trade Toolkit calculators free to use on mobile phones?'),
                a: tx('Yes. Every calculator, Before & After photo studio, LKR quotation generator, job markup tool, field-math sizer, crew wage ledger, and PDF signer runs completely free inside your browser with instant local downloads and zero subscriptions.'),
              },
              {
                q: tx('Do the calculators support Sri Lankan units like LKR, 100 cu.ft cubes, perches, and CEB tariffs?'),
                a: tx('Yes. BLU calculators are calibrated specifically for Sri Lanka: LKR pricing, CEB domestic electricity slabs and net metering, 230V/400V BS 7671 cable tables, 100 cu.ft sand and metal cubes, 50kg cement bags, Sri Lankan perches, and tropical AC BTU cooling loads.'),
              },
              {
                q: tx('Are my site photos, business cards, invoices, and crew wage sheets kept private?'),
                a: tx('Yes. Every PDF, PNG business card, photo comparison, image resize, and wage calculation runs 100% locally inside your phone or computer browser with zero cloud uploads.'),
              },
              {
                q: tx('How can a tradesperson request a new open-source tool on BLU?'),
                a: tx('Use the Open Source Tool Request form above on blu.lk/tools to describe your trade, job-site problem, and preferred calculator or PDF/WhatsApp output. Every request goes directly into the BLU Operations review queue.'),
              },
            ].map((item) => (
              <div key={item.q} className="rounded-2xl border border-blu-border/80 bg-blu-warm/50 p-5">
                <dt className="font-display text-sm font-bold text-blu-ink">{item.q}</dt>
                <dd className="mt-2 text-xs leading-relaxed text-blu-inkSecondary">{item.a}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </div>
  );
}
