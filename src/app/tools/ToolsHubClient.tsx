'use client';

import { useEffect, useState } from 'react';
import { useT } from '@/lib/i18n';
import Link from 'next/link';
import { ArrowRight, Code2, IdCard, Search } from 'lucide-react';
import { TOOL_SUITES } from '@/components/tools/ToolShell';
import { OpenSourceCommunitySection } from '@/components/open-source/OpenSourceClient';
import { apiFetch } from '@/lib/api';

export function ToolsHubClient() {
  const tx = useT();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'trade' | 'docs'>('all');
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
      .catch(() => {
        // Fallback: keep all default tools visible if config endpoint is unreachable
      });
    return () => {
      active = false;
    };
  }, []);

  const visibleSuites = TOOL_SUITES.filter(
    (s) => !s.secondary && !disabledTools.includes(s.id)
  );
  const tradeCount = visibleSuites.filter((s) => s.group === 'trade').length;
  const docsCount = visibleSuites.filter((s) => s.group === 'docs').length;

  const matches = visibleSuites.filter((s) => {
    if (filter !== 'all' && s.group !== filter) return false;
    if (!q) return true;
    return (
      s.name.toLowerCase().includes(q) ||
      s.desc.toLowerCase().includes(q) ||
      s.id.includes(q) ||
      s.short.toLowerCase().includes(q)
    );
  });

  const tradeTools = matches.filter((m) => m.group === 'trade');
  const docTools = matches.filter((m) => m.group === 'docs');

  return (
    <div className="bg-white py-12 lg:py-16">
      <div className="blu-container">
        <div className="flex flex-col justify-between gap-6 border-b border-blu-border pb-8 md:flex-row md:items-end">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-blu-electric">
              <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
              {tx('Free & Open Source Trade Suite · Built for the BLU Worker Community')}
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold tracking-[-0.035em] text-blu-ink sm:text-5xl">
              {tx('BLU Open Source & Trade Toolkit')}
            </h1>
            <p className="mt-2.5 max-w-xl text-[15px] leading-relaxed text-blu-inkSecondary">
              {tx('Daily open-source utilities built for Sri Lankan skilled tradespeople and crews: Before & After photo cards, A4 LKR quotations, crew wage & advance sheets, AC BTU & plumbing pump sizers, concrete & masonry estimators, signed warranties, and CEB bill audits.')}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <a
                href="#request-tool"
                className="inline-flex items-center gap-1.5 rounded-full bg-blu-charcoal px-4 py-2 text-xs font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-blu-electric active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric focus-visible:ring-offset-2"
              >
                <Code2 className="h-3.5 w-3.5 text-blu-sky" aria-hidden="true" />
                {tx('Request an Open Source Tool')}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="w-full max-w-md space-y-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-blu-inkMuted" aria-hidden="true" />
              <input
                type="text"
                name="q"
                autoComplete="off"
                aria-label={tx('Search Blu Trade Toolkit')}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={tx('Search: before/after, invoice, ac btu, plumbing, crew pay, concrete…')}
                className="w-full rounded-full border border-blu-borderStrong bg-blu-warm py-2.5 pl-11 pr-4 text-sm text-blu-ink placeholder:text-blu-inkMuted transition-[border-color,background-color,box-shadow] duration-150 focus:border-blu-electric focus:bg-white focus:outline-none focus:ring-4 focus:ring-blu-electric/15"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ['all', tx('All Trade Tools ({0})', [visibleSuites.length])],
                  ['trade', tx('Field & Trade ({0})', [tradeCount])],
                  ['docs', tx('Documents & Quick Builders ({0})', [docsCount])],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={filter === id}
                  onClick={() => setFilter(id)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-[background-color,color,transform] duration-150 active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric ${
                    filter === id
                      ? 'bg-blu-charcoal text-white'
                      : 'bg-blu-warm text-blu-inkSecondary hover:text-blu-ink'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Profile Integration Callout */}
        <div className="mt-8 flex flex-col justify-between gap-4 rounded-2xl border border-blu-electric/20 bg-blu-ice p-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <IdCard className="mt-0.5 h-5 w-5 shrink-0 text-blu-electric" aria-hidden="true" />
            <div>
              <p className="font-display text-sm font-bold text-blu-ink">
                {tx('Looking for your permanent Blu Card, Portfolio, or PDF CV?')}
              </p>
              <p className="text-xs text-blu-inkSecondary">
                {tx('Every Blu Professional Profile includes an automatically synced Blu Card, project portfolio, and downloadable multilingual PDF CV.')}
              </p>
            </div>
          </div>
          <Link
            href="/dashboard"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-blu-electric px-4 py-2 text-xs font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-blu-electricHover active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric focus-visible:ring-offset-2"
          >
            {tx('Open Professional Dashboard')}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {/* Empty Search State */}
        {tradeTools.length === 0 && docTools.length === 0 && (
          <div className="mt-10 rounded-2xl border border-blu-border bg-blu-warm p-10 text-center">
            <p className="font-display text-lg font-bold text-blu-ink">
              {tx('No trade tools match “{0}”', [query])}
            </p>
            <p className="mt-1 text-sm text-blu-inkSecondary">
              {tx('Try searching for wire sizing, solar, handover, warranty, invoice, PDF, or QR.')}
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setFilter('all');
              }}
              className="mt-4 inline-flex items-center rounded-full bg-blu-charcoal px-5 py-2 text-xs font-semibold text-white hover:bg-blu-electric"
            >
              {tx('Show All Trade Tools')}
            </button>
          </div>
        )}

        {/* Priority Field & Trade Tools */}
        {tradeTools.length > 0 && (
          <section className="mt-10">
            <div className="flex items-baseline justify-between">
              <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-blu-electric">
                {tx('Field & Trade Essentials')}
              </h2>
              <span className="text-xs text-blu-inkMuted">
                {tx('Before & After, Quotes, Crew Wages, AC BTU, Plumbing, Concrete, Solar & Wire Sizing')}
              </span>
            </div>
            <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {tradeTools.map((suite) => (
                <Link
                  key={suite.id}
                  href={suite.href}
                  className="blu-hover-lift group flex flex-col justify-between rounded-2xl border border-blu-border bg-blu-warm/60 p-6 transition-[border-color,background-color] duration-150 hover:border-blu-electric hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric focus-visible:ring-offset-2"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blu-charcoal text-white transition-colors duration-150 group-hover:bg-blu-electric">
                        <suite.icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <ArrowRight
                        className="h-4 w-4 text-blu-inkMuted transition-[transform,color] duration-150 group-hover:translate-x-0.5 group-hover:text-blu-ink motion-reduce:transform-none"
                        aria-hidden="true"
                      />
                    </div>
                    <h3 className="mt-5 font-display text-base font-bold text-blu-ink transition-colors duration-150 group-hover:text-blu-electric">
                      {tx(suite.name)}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-blu-inkSecondary">{tx(suite.desc)}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Document & Quick Utilities */}
        {docTools.length > 0 && (
          <section className="mt-12">
            <div className="flex items-baseline justify-between">
              <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-blu-ink">
                {tx('Document, Image & Quick Builders')}
              </h2>
              <span className="text-xs text-blu-inkMuted">{tx('PDF Studio, Image Optimizer, Sheets & Docs')}</span>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {docTools.map((suite) => (
                <Link
                  key={suite.id}
                  href={suite.href}
                  className="blu-hover-lift group rounded-2xl border border-blu-border bg-white p-5 transition-[border-color] duration-150 hover:border-blu-electric focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric focus-visible:ring-offset-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blu-warm text-blu-ink transition-colors duration-150 group-hover:bg-blu-charcoal group-hover:text-white">
                      <suite.icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <ArrowRight
                      className="h-4 w-4 text-blu-inkMuted transition-[transform,color] duration-150 group-hover:translate-x-0.5 group-hover:text-blu-ink motion-reduce:transform-none"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="mt-4 font-display text-[15px] font-bold text-blu-ink transition-colors duration-150 group-hover:text-blu-electric">
                    {tx(suite.name)}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-blu-inkSecondary">{tx(suite.desc)}</p>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Merged BLU Open Source Community Mission, Live Roadmap & Tool Request Form */}
        <OpenSourceCommunitySection />

        {/* Visible AEO FAQ Section matching /tools page FAQPage JSON-LD 1:1 */}
        <section className="blu-tools-faq mt-14 rounded-2xl border border-blu-border bg-blu-warm/70 p-6 sm:p-8">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-blu-electric">
            {tx('Toolkit & Open Source Quick Answers')}
          </p>
          <h2 className="mt-1.5 font-display text-2xl font-extrabold text-blu-ink">
            {tx('Frequently Asked Questions About BLU Open Source & Trade Tools')}
          </h2>
          <dl className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {[
              {
                q: tx('Are all 19 BLU Trade Toolkit calculators free to use on mobile phones?'),
                a: tx('Yes. Every calculator, Before & After photo studio, LKR quotation generator, crew wage ledger, and PDF signer in the BLU Trade Toolkit runs free directly inside your phone or desktop browser with no mandatory paywall.'),
              },
              {
                q: tx('Do the calculators support Sri Lankan units like LKR, 100 cu.ft cubes, and CEB tariffs?'),
                a: tx('Yes. BLU calculators are calibrated specifically for Sri Lanka: LKR pricing, CEB domestic electricity slabs and net metering, 230V/400V BS 7671 cable tables, 100 cu.ft sand and metal cubes, 50kg cement bags, Sri Lankan perches, and tropical AC BTU cooling loads.'),
              },
              {
                q: tx('Are my site photos, PDFs, and crew wage sheets kept private?'),
                a: tx('Yes. All PDF signing, photo comparisons, image optimization, and wage calculations run locally inside your browser memory without uploading sensitive files unless you explicitly choose Cloud Save while signed in.'),
              },
              {
                q: tx('How can a tradesperson request a new open-source tool on BLU?'),
                a: tx('Use the Open Source Tool Request form above on blu.lk/tools to describe your trade, job-site problem, and preferred calculator or PDF/WhatsApp output. Every request goes straight to the BLU engineering review queue.'),
              },
            ].map((item) => (
              <div key={item.q} className="rounded-xl border border-blu-border bg-white p-5">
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
