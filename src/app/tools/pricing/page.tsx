'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useT } from '@/lib/i18n';
import {
  ArrowRight,
  Check,
  Copy,
  MessageCircle,
  Receipt,
  ShieldAlert,
} from 'lucide-react';
import { ToolShell } from '@/components/tools/ToolShell';

export default function JobPricingToolPage() {
  const tx = useT();
  const [jobTitle, setJobTitle] = useState('House Rewiring & DB Panel Upgrade');
  const [materialsLkr, setMaterialsLkr] = useState(45000);
  const [wastePct, setWastePct] = useState(10);
  const [crewDays, setCrewDays] = useState(3);
  const [dayRateLkr, setDayRateLkr] = useState(9500);
  const [transportOverheadLkr, setTransportOverheadLkr] = useState(7500);
  const [mode, setMode] = useState<'margin' | 'markup'>('margin');
  const [targetPct, setTargetPct] = useState(25);
  const [depositPct, setDepositPct] = useState(40);
  const [copied, setCopied] = useState(false);

  const safeMat = Math.max(0, materialsLkr);
  const safeWaste = Math.max(0, Math.min(50, wastePct));
  const materialsWithWaste = safeMat * (1 + safeWaste / 100);
  const labourCost = Math.max(0, crewDays) * Math.max(0, dayRateLkr);
  const overhead = Math.max(0, transportOverheadLkr);
  const totalDirectCost = materialsWithWaste + labourCost + overhead;

  const safePct = Math.max(0, Math.min(mode === 'margin' ? 85 : 200, targetPct));
  const clientPrice =
    mode === 'margin'
      ? totalDirectCost / Math.max(0.15, 1 - safePct / 100)
      : totalDirectCost * (1 + safePct / 100);

  const netProfit = Math.max(0, clientPrice - totalDirectCost);
  const actualMarginPct = clientPrice > 0 ? (netProfit / clientPrice) * 100 : 0;
  const actualMarkupPct = totalDirectCost > 0 ? (netProfit / totalDirectCost) * 100 : 0;

  const depositLkr = clientPrice * (Math.max(0, Math.min(100, depositPct)) / 100);
  const balanceLkr = Math.max(0, clientPrice - depositLkr);

  const fmt = (n: number) => `LKR ${Math.round(n).toLocaleString('en-LK')}`;

  const whatsappSummary = [
    `*Estimated Quotation — ${jobTitle || 'Skilled Trade Job'}*`,
    '',
    `Total Quoted Amount: *${fmt(clientPrice)}*`,
    `Advance (${depositPct}% before material purchase): ${fmt(depositLkr)}`,
    `Balance upon completion & handover: ${fmt(balanceLkr)}`,
    '',
    'Includes materials, skilled labour, testing & clean-up.',
  ].join('\n');

  function copySummary() {
    navigator.clipboard?.writeText(whatsappSummary).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <ToolShell
      title={tx('BLU Job Quote, Markup & Margin Calculator')}
      subtitle={tx('Stop under-quoting fixed jobs: factor in 10% material waste, crew labour, transport, true profit margin vs. markup, and advance deposit splits in LKR.')}
      actions={
        <>
          <button type="button" onClick={copySummary} className="blu-btn-outline !px-3 !py-1.5 !text-xs">
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {copied ? tx('Copied') : tx('Copy Quote')}
          </button>
          <a
            href={`https://wa.me/?text=${encodeURIComponent(whatsappSummary)}`}
            target="_blank"
            rel="noreferrer"
            className="blu-btn-primary !px-3.5 !py-1.5 !text-xs"
          >
            <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
            {tx('Send Quote on WhatsApp')}
          </a>
        </>
      }
    >
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Inputs */}
        <div className="blu-bento-card space-y-5 p-6 lg:col-span-7">
          <h2 className="font-display text-base font-extrabold text-blu-ink">
            {tx('Job Cost Inputs (LKR)')}
          </h2>

          <label className="block">
            <span className="text-xs font-semibold text-blu-ink">{tx('Job Description')}</span>
            <input
              type="text"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              className="blu-input mt-1.5"
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-xs font-semibold text-blu-ink">{tx('Estimated Hardware / Materials (LKR)')}</span>
              <input
                type="number"
                min={0}
                step={500}
                value={materialsLkr}
                onChange={(e) => setMaterialsLkr(Number(e.target.value) || 0)}
                className="blu-input mt-1.5 tabular-nums"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-blu-ink">{tx('Material Waste & Consumables Buffer (%)')}</span>
              <input
                type="number"
                min={0}
                max={40}
                value={wastePct}
                onChange={(e) => setWastePct(Number(e.target.value) || 0)}
                className="blu-input mt-1.5 tabular-nums"
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <label className="block">
              <span className="text-xs font-semibold text-blu-ink">{tx('Work Days')}</span>
              <input
                type="number"
                min={0.5}
                step={0.5}
                value={crewDays}
                onChange={(e) => setCrewDays(Number(e.target.value) || 0)}
                className="blu-input mt-1.5 tabular-nums"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-blu-ink">{tx('Crew Daily Cost (LKR/day)')}</span>
              <input
                type="number"
                min={0}
                step={500}
                value={dayRateLkr}
                onChange={(e) => setDayRateLkr(Number(e.target.value) || 0)}
                className="blu-input mt-1.5 tabular-nums"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-blu-ink">{tx('Transport / Fuel / Misc (LKR)')}</span>
              <input
                type="number"
                min={0}
                step={500}
                value={transportOverheadLkr}
                onChange={(e) => setTransportOverheadLkr(Number(e.target.value) || 0)}
                className="blu-input mt-1.5 tabular-nums"
              />
            </label>
          </div>

          {/* Profit Mode Toggle + Advance Deposit */}
          <div className="grid gap-4 border-t border-blu-border pt-5 sm:grid-cols-2">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-blu-ink">
                  {mode === 'margin' ? tx('Target Profit Margin (%)') : tx('Target Markup on Cost (%)')}
                </span>
                <div className="inline-flex rounded-full border border-blu-border bg-blu-warm p-0.5 text-[11px] font-semibold">
                  <button
                    type="button"
                    onClick={() => setMode('margin')}
                    className={`rounded-full px-2.5 py-0.5 ${
                      mode === 'margin' ? 'bg-blu-charcoal text-white' : 'text-blu-inkSecondary'
                    }`}
                  >
                    {tx('Margin')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('markup')}
                    className={`rounded-full px-2.5 py-0.5 ${
                      mode === 'markup' ? 'bg-blu-charcoal text-white' : 'text-blu-inkSecondary'
                    }`}
                  >
                    {tx('Markup')}
                  </button>
                </div>
              </div>
              <input
                type="number"
                min={0}
                max={mode === 'margin' ? 80 : 200}
                value={targetPct}
                onChange={(e) => setTargetPct(Number(e.target.value) || 0)}
                className="blu-input mt-1.5 tabular-nums"
              />
            </div>

            <label className="block">
              <span className="text-xs font-semibold text-blu-ink">{tx('Advance Deposit (%)')}</span>
              <input
                type="number"
                min={0}
                max={100}
                step={5}
                value={depositPct}
                onChange={(e) => setDepositPct(Number(e.target.value) || 0)}
                className="blu-input mt-1.5 tabular-nums"
              />
            </label>
          </div>
        </div>

        {/* Right Result Breakdown Card */}
        <div className="flex flex-col gap-5 lg:col-span-5">
          <div className="blu-bento-card flex flex-col justify-between border-white/15 bg-blu-charcoal p-6 text-white sm:p-7">
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-blu-sky">
                {tx('Recommended Client Quote')}
              </p>
              <p className="mt-2 font-display text-4xl font-extrabold tracking-tight tabular-nums">
                {fmt(clientPrice)}
              </p>
              <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold">
                <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-emerald-300 tabular-nums">
                  {tx('Profit: {0}', [fmt(netProfit)])}
                </span>
                <span className="rounded-full bg-white/10 px-3 py-1 text-blu-iceInk tabular-nums">
                  {tx('{0}% Margin · {1}% Markup', [
                    actualMarginPct.toFixed(1),
                    actualMarkupPct.toFixed(1),
                  ])}
                </span>
              </div>
            </div>

            <div className="mt-6 space-y-2.5 border-t border-white/15 pt-4 text-xs">
              <div className="flex justify-between">
                <span className="text-blu-darkSecondary">{tx('Materials + {0}% waste', [safeWaste])}</span>
                <span className="font-bold tabular-nums">{fmt(materialsWithWaste)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-blu-darkSecondary">{tx('Crew Labour ({0} days)', [crewDays])}</span>
                <span className="font-bold tabular-nums">{fmt(labourCost)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-blu-darkSecondary">{tx('Transport & Site Overhead')}</span>
                <span className="font-bold tabular-nums">{fmt(overhead)}</span>
              </div>
              <div className="flex justify-between border-t border-white/15 pt-2.5 text-sm">
                <span className="font-semibold text-blu-sky">{tx('Total Direct Cost')}</span>
                <span className="font-extrabold tabular-nums">{fmt(totalDirectCost)}</span>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2.5 rounded-2xl border border-white/10 bg-white/[0.06] p-4 text-xs">
              <div>
                <p className="text-blu-darkMuted">{tx('Advance ({0}%)', [depositPct])}</p>
                <p className="mt-1 font-display text-base font-extrabold tabular-nums text-white">
                  {fmt(depositLkr)}
                </p>
              </div>
              <div>
                <p className="text-blu-darkMuted">{tx('On Completion')}</p>
                <p className="mt-1 font-display text-base font-extrabold tabular-nums text-emerald-300">
                  {fmt(balanceLkr)}
                </p>
              </div>
            </div>
          </div>

          <div className="blu-bento-card p-5 text-xs text-blu-inkSecondary">
            <p className="flex items-center gap-1.5 font-bold text-blu-ink">
              <ShieldAlert className="h-4 w-4 text-blu-electric" aria-hidden="true" />
              {tx('Why Markup ≠ Profit Margin')}
            </p>
            <p className="mt-1.5 leading-relaxed">
              {tx('Adding 25% markup to a LKR 100,000 cost gives LKR 125,000 — which is only a 20% true profit margin. To actually keep 25% margin, you need a 33.3% markup.')}
            </p>
            <Link
              href="/tools/business"
              className="mt-3.5 inline-flex items-center gap-1.5 font-semibold text-blu-electric hover:underline"
            >
              <Receipt className="h-3.5 w-3.5" aria-hidden="true" />
              {tx('Turn this into a formal A4 LKR Quotation PDF')}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </ToolShell>
  );
}
