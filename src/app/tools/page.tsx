'use client';

import { useEffect, useState } from 'react';
import { useT } from '@/lib/i18n';
import Link from 'next/link';
import { ArrowRight, IdCard, Search } from 'lucide-react';
import { TOOL_SUITES } from '@/components/tools/ToolShell';
import { apiFetch } from '@/lib/api';

export default function TradeToolkitHubPage() {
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
        <div className="flex flex-col justify-between gap-6 border-b border-[#E5E7EB] pb-8 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#0055FF]">
              {tx('Secondary Utility Suite · Browser-Native & Free')}
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold tracking-[-0.035em] text-[#111318] sm:text-5xl">
              {tx('Blu Trade Toolkit')}
            </h1>
            <p className="mt-2.5 max-w-xl text-[15px] leading-relaxed text-[#525866]">
              {tx('Practical daily utilities for Sri Lankan tradespeople and contractors: signed warranty certificates, LKR quotations and invoices, 16 material estimators, before/after visuals, PDF signing, and electricity bill calculations.')}
            </p>
          </div>

          <div className="w-full max-w-md space-y-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E6E73]" />
              <input
                type="text"
                aria-label={tx('Search Blu Trade Toolkit')}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={tx('Search: warranty, invoice, estimator, pdf sign, qr...')}
                className="w-full rounded-full border border-[#D2D2D7] bg-[#F7F6F2] py-2.5 pl-11 pr-4 text-sm text-[#111318] placeholder:text-[#86868B] transition focus:border-[#0055FF] focus:bg-white focus:outline-none"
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
                  onClick={() => setFilter(id)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    filter === id
                      ? 'bg-[#111318] text-white'
                      : 'bg-[#F7F6F2] text-[#525866] hover:text-[#111318]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Profile Integration Callout */}
        <div className="mt-8 flex flex-col justify-between gap-4 rounded-2xl border border-[#0055FF]/20 bg-[#F5F9FF] p-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <IdCard className="mt-0.5 h-5 w-5 shrink-0 text-[#0055FF]" />
            <div>
              <p className="font-display text-sm font-bold text-[#111318]">
                {tx('Looking for your permanent Blu Card, Portfolio, or PDF CV?')}
              </p>
              <p className="text-xs text-[#525866]">
                {tx('Every Blu Professional Profile includes an automatically synced Blu Card, project portfolio, and downloadable multilingual PDF CV.')}
              </p>
            </div>
          </div>
          <Link
            href="/dashboard"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#0055FF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0044CC]"
          >
            {tx('Open Professional Dashboard')}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Empty Search State */}
        {tradeTools.length === 0 && docTools.length === 0 && (
          <div className="mt-10 rounded-2xl border border-[#E5E7EB] bg-[#F7F6F2] p-10 text-center">
            <p className="font-display text-lg font-bold text-[#111318]">
              {tx('No trade tools match “{0}”', [query])}
            </p>
            <p className="mt-1 text-sm text-[#525866]">
              {tx('Try searching for wire sizing, solar, handover, warranty, invoice, PDF, or QR.')}
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setFilter('all');
              }}
              className="mt-4 inline-flex items-center rounded-full bg-[#111318] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0055FF]"
            >
              {tx('Show All Trade Tools')}
            </button>
          </div>
        )}

        {/* Priority Field & Trade Tools */}
        {tradeTools.length > 0 && (
          <section className="mt-10">
            <div className="flex items-baseline justify-between">
              <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-[#0055FF]">
                {tx('Field & Trade Essentials')}
              </h2>
              <span className="text-xs text-[#6E6E73]">
                {tx('Warranty, Invoices, Estimators, Before/After, PDF Signer & CEB Power')}
              </span>
            </div>
            <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {tradeTools.map((suite) => (
                <Link
                  key={suite.id}
                  href={suite.href}
                  className="group flex flex-col justify-between rounded-2xl border border-[#E5E7EB] bg-[#F7F6F2]/60 p-6 transition hover:border-[#111318] hover:bg-white"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#111318] text-white transition group-hover:bg-[#0055FF]">
                        <suite.icon className="h-5 w-5" />
                      </div>
                      <ArrowRight className="h-4 w-4 text-[#86868B] transition-transform group-hover:translate-x-0.5 group-hover:text-[#111318]" />
                    </div>
                    <h3 className="mt-5 font-display text-base font-bold text-[#111318] group-hover:text-[#0055FF]">
                      {tx(suite.name)}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#525866]">{tx(suite.desc)}</p>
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
              <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-[#111318]">
                {tx('Document, Image & Quick Builders')}
              </h2>
              <span className="text-xs text-[#6E6E73]">{tx('PDF Studio, Image Optimizer, Sheets & Docs')}</span>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {docTools.map((suite) => (
                <Link
                  key={suite.id}
                  href={suite.href}
                  className="group rounded-2xl border border-[#E5E7EB] bg-white p-5 transition hover:border-[#111318]"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F7F6F2] text-[#111318] transition group-hover:bg-[#111318] group-hover:text-white">
                      <suite.icon className="h-5 w-5" />
                    </div>
                    <ArrowRight className="h-4 w-4 text-[#86868B] group-hover:text-[#111318]" />
                  </div>
                  <h3 className="mt-4 font-display text-[15px] font-bold text-[#111318] group-hover:text-[#0055FF]">
                    {tx(suite.name)}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#525866]">{tx(suite.desc)}</p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
