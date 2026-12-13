'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Search } from 'lucide-react';
import { TOOL_SUITES } from '@/components/tools/ToolShell';

const NEW_TOOL_IDS = new Set(['sign', 'warranty', 'electricity']);

export default function DigitalToolsHubPage() {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'growth' | 'core'>('all');
  const q = query.trim().toLowerCase();

  const totalCount = TOOL_SUITES.length;
  const totalGrowthCount = TOOL_SUITES.filter((s) => s.group === 'growth').length;
  const totalCoreCount = TOOL_SUITES.filter((s) => s.group === 'core').length;

  const matches = TOOL_SUITES.filter((s) => {
    if (filter !== 'all' && s.group !== filter) return false;
    if (!q) return true;
    return (
      s.name.toLowerCase().includes(q) ||
      s.desc.toLowerCase().includes(q) ||
      s.id.includes(q) ||
      s.short.toLowerCase().includes(q)
    );
  });

  const growthTools = matches.filter((m) => m.group === 'growth');
  const coreTools = matches.filter((m) => m.group === 'core');

  return (
    <div className="bg-white py-12 lg:py-16">
      <div className="blu-container">
        {/* Clean Apple Studio Header + Search */}
        <div className="flex flex-col justify-between gap-6 border-b border-[#E5E5EA] pb-8 md:flex-row md:items-end">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#0055FF]">
              <span className="h-2 w-2 rounded-full bg-[#0055FF]" />
              {totalCount} Browser-Native Tools · Free &amp; Private
            </div>
            <h1 className="mt-2.5 font-display text-3xl font-bold tracking-[-0.035em] text-[#1D1D1F] sm:text-5xl">
              Blu Digital Tools
            </h1>
            <p className="mt-2.5 max-w-xl text-[15px] leading-relaxed text-[#6E6E73]">
              Everything Sri Lankan homeowners, technicians, and service businesses need: PDF
              signing, signed warranty certificates, CEB electricity calculator, digital business
              cards, portfolios, LKR invoices, estimators, sheets, and dev utilities.
            </p>
          </div>

          <div className="w-full max-w-md space-y-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E6E73]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search: sign pdf, warranty, ceb electricity, invoice, qr..."
                className="w-full rounded-full border border-[#D2D2D7] bg-[#F5F5F7]/70 py-2.5 pl-11 pr-4 text-sm text-[#1D1D1F] placeholder:text-[#86868B] transition focus:border-[#0055FF] focus:bg-white focus:outline-none"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ['all', `All Tools (${totalCount})`],
                  ['growth', `Pro & Home (${totalGrowthCount})`],
                  ['core', `Files & Productivity (${totalCoreCount})`],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  onClick={() => setFilter(id)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    filter === id
                      ? 'bg-[#1D1D1F] text-white'
                      : 'bg-[#F5F5F7] text-[#6E6E73] hover:text-[#1D1D1F]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Pro & Homeowner Growth Suite */}
        {growthTools.length > 0 && (
          <section className="mt-10">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-[#0055FF]">
                Pro &amp; Homeowner Growth Suite
              </h2>
              <span className="text-xs text-[#6E6E73]">
                Cards, Portfolios, Warranties, CEB Power, Slots &amp; Estimators
              </span>
            </div>

            <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {growthTools.map((suite) => {
                const needsAccount = suite.id === 'home' || suite.id === 'bookings';
                const isNew = NEW_TOOL_IDS.has(suite.id);
                return (
                  <Link
                    key={suite.id}
                    href={suite.href}
                    className="group flex flex-col justify-between rounded-2xl border border-[#E5E5EA] bg-[#F5F5F7]/50 p-6 transition hover:border-[#1D1D1F] hover:bg-white hover:shadow-[0_14px_34px_-22px_rgba(0,0,0,0.2)]"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0055FF] text-white shadow-sm transition group-hover:bg-[#1D1D1F]">
                          <suite.icon className="h-5 w-5" />
                        </div>
                        <div className="flex items-center gap-2">
                          {isNew && (
                            <span className="rounded-full bg-[#0055FF]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#0055FF]">
                              New
                            </span>
                          )}
                          {needsAccount && (
                            <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#6E6E73] ring-1 ring-[#E5E5EA]">
                              Sign in
                            </span>
                          )}
                          <ArrowRight className="h-4 w-4 text-[#86868B] transition-transform group-hover:translate-x-0.5 group-hover:text-[#1D1D1F]" />
                        </div>
                      </div>
                      <h3 className="mt-5 font-display text-lg font-bold tracking-[-0.02em] text-[#1D1D1F] group-hover:text-[#0055FF]">
                        {suite.name}
                      </h3>
                      <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#6E6E73]">
                        {suite.desc}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* Core Productivity & File Studios */}
        {coreTools.length > 0 && (
          <section className="mt-14">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-[#1D1D1F]">
                Documents, Finance &amp; Technical Utilities
              </h2>
              <span className="text-xs text-[#6E6E73]">
                PDF Signer, Invoices, PDF Studio, Sheets, Image, QR, Diagrams &amp; Dev
              </span>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {coreTools.map((suite) => {
                const isNew = NEW_TOOL_IDS.has(suite.id);
                return (
                  <Link
                    key={suite.id}
                    href={suite.href}
                    className="group flex flex-col justify-between rounded-2xl border border-[#E5E5EA] bg-white p-5 transition hover:border-[#1D1D1F] hover:shadow-[0_14px_34px_-22px_rgba(0,0,0,0.18)]"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F5F5F7] text-[#1D1D1F] transition group-hover:bg-[#1D1D1F] group-hover:text-white">
                          <suite.icon className="h-5 w-5" />
                        </div>
                        <div className="flex items-center gap-2">
                          {isNew && (
                            <span className="rounded-full bg-[#0055FF]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#0055FF]">
                              New
                            </span>
                          )}
                          <ArrowRight className="h-4 w-4 text-[#86868B] transition-transform group-hover:translate-x-0.5 group-hover:text-[#1D1D1F]" />
                        </div>
                      </div>
                      <h3 className="mt-4 font-display text-[15.5px] font-bold tracking-[-0.015em] text-[#1D1D1F] group-hover:text-[#0055FF]">
                        {suite.name}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#6E6E73]">{suite.desc}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {matches.length === 0 && (
          <div className="mt-12 rounded-2xl border border-[#E5E5EA] bg-[#F5F5F7]/50 p-12 text-center">
            <p className="text-sm font-semibold text-[#1D1D1F]">
              No tools matched &ldquo;{query}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setFilter('all');
              }}
              className="mt-3 rounded-full bg-[#1D1D1F] px-4 py-2 text-xs font-semibold text-white"
            >
              Show all {totalCount} tools
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
