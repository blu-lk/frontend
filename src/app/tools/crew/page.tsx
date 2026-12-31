'use client';

import { useEffect, useMemo, useState } from 'react';
import { useT } from '@/lib/i18n';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import {
  FileDown,
  MessageCircle,
  Plus,
  RotateCcw,
  Trash2,
  Users,
  Wallet,
} from 'lucide-react';
import { ToolShell } from '@/components/tools/ToolShell';
import { CloudSaveButton } from '@/components/tools/CloudSaveButton';

interface CrewMember {
  id: string;
  name: string;
  role: string;
  dailyRate: number;
  daysWorked: number;
  advancePaid: number;
}

interface SiteExpense {
  id: string;
  label: string;
  amount: number;
}

const STORAGE_KEY = 'blu_crew_ledger_v1';

const DEFAULT_CREW: CrewMember[] = [
  { id: 'w1', name: 'Sunil (Head Baas)', role: 'Lead Technician / Baas', dailyRate: 5500, daysWorked: 5, advancePaid: 5000 },
  { id: 'w2', name: 'Nuwan', role: 'Skilled Helper', dailyRate: 3500, daysWorked: 5, advancePaid: 3000 },
  { id: 'w3', name: 'Chamara', role: 'Helper (Golaya)', dailyRate: 3000, daysWorked: 4.5, advancePaid: 2000 },
];

const DEFAULT_EXPENSES: SiteExpense[] = [
  { id: 'e1', label: 'Hardware & Consumables (Conduit, Screws, Tape)', amount: 14500 },
  { id: 'e2', label: 'Site Transport & Fuel', amount: 6500 },
  { id: 'e3', label: 'Site Tea & Refreshments', amount: 3200 },
];

function cleanAscii(s: string): string {
  return s.replace(/[^\x20-\x7E\xA0-\xFF]/g, ' ').replace(/\s+/g, ' ').trim();
}

export default function CrewWageTrackerPage() {
  const tx = useT();
  const [siteName, setSiteName] = useState('Nawala Residence Rewiring & DB Job');
  const [weekLabel, setWeekLabel] = useState('');
  const [contractValue, setContractValue] = useState(125000);
  const [crew, setCrew] = useState<CrewMember[]>(DEFAULT_CREW);
  const [expenses, setExpenses] = useState<SiteExpense[]>(DEFAULT_EXPENSES);
  const [storageReady, setStorageReady] = useState(false);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    setWeekLabel((prev) => prev || new Date().toLocaleDateString('en-LK'));
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as {
          siteName?: string;
          weekLabel?: string;
          contractValue?: number;
          crew?: CrewMember[];
          expenses?: SiteExpense[];
        };
        if (parsed.siteName !== undefined) setSiteName(parsed.siteName);
        if (parsed.weekLabel) setWeekLabel(parsed.weekLabel);
        if (typeof parsed.contractValue === 'number') setContractValue(parsed.contractValue);
        if (Array.isArray(parsed.crew) && parsed.crew.length > 0) setCrew(parsed.crew);
        if (Array.isArray(parsed.expenses)) setExpenses(parsed.expenses);
      }
    } catch {
      // ignore storage errors
    } finally {
      setStorageReady(true);
    }
  }, []);

  useEffect(() => {
    if (!storageReady) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ siteName, weekLabel, contractValue, crew, expenses })
      );
    } catch {
      // ignore quota errors
    }
  }, [siteName, weekLabel, contractValue, crew, expenses, storageReady]);

  const totals = useMemo(() => {
    const grossWages = crew.reduce((s, w) => s + Math.max(0, w.dailyRate) * Math.max(0, w.daysWorked), 0);
    const totalAdvances = crew.reduce((s, w) => s + Math.max(0, w.advancePaid), 0);
    const netBalanceDue = grossWages - totalAdvances;
    const totalExpenses = expenses.reduce((s, e) => s + Math.max(0, e.amount), 0);
    const totalJobCost = grossWages + totalExpenses;
    const netProfit = Math.max(0, contractValue) - totalJobCost;
    const marginPct = contractValue > 0 ? (netProfit / contractValue) * 100 : 0;
    return {
      grossWages,
      totalAdvances,
      netBalanceDue,
      totalExpenses,
      totalJobCost,
      netProfit,
      marginPct,
    };
  }, [crew, expenses, contractValue]);

  const fmt = (n: number) => `LKR ${Math.round(n).toLocaleString('en-LK')}`;

  function resetSample() {
    setSiteName('Nawala Residence Rewiring & DB Job');
    setWeekLabel(new Date().toLocaleDateString('en-LK'));
    setContractValue(125000);
    setCrew(DEFAULT_CREW);
    setExpenses(DEFAULT_EXPENSES);
  }

  async function downloadWagePdf() {
    setExporting(true);
    try {
      const pdfDoc = await PDFDocument.create();
      const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
      const fontReg = await pdfDoc.embedFont(StandardFonts.Helvetica);

      let page = pdfDoc.addPage([595, 842]);
      const W = 595;
      const H = 842;
      const M = 44;
      let y = H - 48;

      const navy = rgb(25 / 255, 52 / 255, 95 / 255);
      const royal = rgb(50 / 255, 104 / 255, 198 / 255);
      const slate = rgb(74 / 255, 93 / 255, 122 / 255);
      const border = rgb(212 / 255, 226 / 255, 247 / 255);
      const ice = rgb(237 / 255, 243 / 255, 255 / 255);

      page.drawRectangle({ x: 0, y: H - 6, width: W, height: 6, color: royal });
      page.drawText('BLU CREW WAGE & JOB EXPENSE SHEET', { x: M, y, size: 9, font: fontBold, color: royal });
      page.drawText(cleanAscii(weekLabel), { x: W - M - 90, y, size: 9, font: fontBold, color: slate });
      y -= 24;
      page.drawText(cleanAscii(siteName || 'Trade Site Job').slice(0, 56), { x: M, y, size: 17, font: fontBold, color: navy });
      y -= 26;

      // Summary KPI strip
      page.drawRectangle({ x: M, y: y - 46, width: W - M * 2, height: 52, color: ice, borderColor: border, borderWidth: 0.8 });
      page.drawText('CONTRACT VALUE', { x: M + 12, y: y - 8, size: 7.5, font: fontBold, color: slate });
      page.drawText(cleanAscii(fmt(contractValue)), { x: M + 12, y: y - 28, size: 12, font: fontBold, color: navy });

      page.drawText('NET PAYOUT DUE', { x: M + 178, y: y - 8, size: 7.5, font: fontBold, color: royal });
      page.drawText(cleanAscii(fmt(totals.netBalanceDue)), { x: M + 178, y: y - 28, size: 12, font: fontBold, color: royal });

      page.drawText('EST. JOB PROFIT', { x: M + 350, y: y - 8, size: 7.5, font: fontBold, color: slate });
      page.drawText(`${cleanAscii(fmt(totals.netProfit))} (${totals.marginPct.toFixed(0)}%)`, {
        x: M + 350,
        y: y - 28,
        size: 12,
        font: fontBold,
        color: totals.netProfit >= 0 ? rgb(5 / 255, 150 / 255, 105 / 255) : rgb(190 / 255, 18 / 255, 60 / 255),
      });
      y -= 68;

      // Crew Table
      page.drawRectangle({ x: M, y: y - 6, width: W - M * 2, height: 20, color: navy });
      page.drawText('WORKER / ROLE', { x: M + 8, y, size: 8, font: fontBold, color: rgb(1, 1, 1) });
      page.drawText('DAYS', { x: 248, y, size: 8, font: fontBold, color: rgb(1, 1, 1) });
      page.drawText('RATE', { x: 294, y, size: 8, font: fontBold, color: rgb(1, 1, 1) });
      page.drawText('ADVANCE', { x: 372, y, size: 8, font: fontBold, color: rgb(1, 1, 1) });
      page.drawText('BALANCE DUE', { x: 454, y, size: 8, font: fontBold, color: rgb(1, 1, 1) });
      y -= 22;

      const ensureSpace = (minY: number) => {
        if (y < minY) {
          page = pdfDoc.addPage([W, H]);
          y = H - 54;
        }
      };

      for (const w of crew) {
        ensureSpace(90);
        const gross = Math.max(0, w.dailyRate) * Math.max(0, w.daysWorked);
        const bal = gross - Math.max(0, w.advancePaid);
        page.drawText(cleanAscii(`${w.name} (${w.role})`).slice(0, 34), { x: M + 8, y, size: 9, font: fontBold, color: navy });
        page.drawText(`${w.daysWorked}d`, { x: 248, y, size: 9, font: fontReg, color: slate });
        page.drawText(cleanAscii(Math.round(w.dailyRate).toLocaleString('en-LK')), { x: 294, y, size: 9, font: fontReg, color: slate });
        page.drawText(cleanAscii(Math.round(w.advancePaid).toLocaleString('en-LK')), { x: 372, y, size: 9, font: fontReg, color: slate });
        page.drawText(cleanAscii(fmt(bal)), { x: 454, y, size: 9.5, font: fontBold, color: royal });
        y -= 19;
        page.drawLine({ start: { x: M, y: y + 8 }, end: { x: W - M, y: y + 8 }, thickness: 0.5, color: border });
      }

      y -= 8;
      page.drawText(`Gross Wages: ${cleanAscii(fmt(totals.grossWages))}   |   Advances Paid: ${cleanAscii(fmt(totals.totalAdvances))}   |   Balance Due: ${cleanAscii(fmt(totals.netBalanceDue))}`, {
        x: M + 8,
        y,
        size: 9,
        font: fontBold,
        color: navy,
      });
      y -= 28;

      if (expenses.length > 0) {
        ensureSpace(120);
        page.drawText('SITE EXPENSES & MATERIALS', { x: M, y, size: 9, font: fontBold, color: royal });
        y -= 16;
        for (const e of expenses) {
          ensureSpace(75);
          page.drawText(cleanAscii(e.label).slice(0, 62), { x: M + 8, y, size: 9, font: fontReg, color: navy });
          page.drawText(cleanAscii(fmt(e.amount)), { x: 454, y, size: 9, font: fontBold, color: navy });
          y -= 16;
        }
        y -= 6;
        page.drawText(`Total Site Expenses: ${cleanAscii(fmt(totals.totalExpenses))}`, { x: M + 8, y, size: 9.5, font: fontBold, color: navy });
      }

      page.drawText('Generated privately in your browser with BLU Trade Toolkit (blu.lk/tools/crew)', {
        x: M,
        y: 30,
        size: 8,
        font: fontReg,
        color: slate,
      });

      const bytes = await pdfDoc.save();
      const url = URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `blu-crew-wages-${new Date().toISOString().slice(0, 10)}.pdf`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    } finally {
      setExporting(false);
    }
  }

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(
    [
      `*BLU Crew Wage & Expense Sheet*`,
      `Job: ${siteName} (${weekLabel})`,
      '',
      '*Crew Payouts:*',
      ...crew.map((w) => {
        const gross = w.dailyRate * w.daysWorked;
        const bal = gross - w.advancePaid;
        return `• ${w.name}: ${w.daysWorked}d × ${w.dailyRate.toLocaleString()} = ${fmt(gross)} (Adv: ${w.advancePaid.toLocaleString()}) -> *Balance: ${fmt(bal)}*`;
      }),
      '',
      `Total Gross Wages: ${fmt(totals.grossWages)}`,
      `Advances Paid: ${fmt(totals.totalAdvances)}`,
      `*Net Cash Needed Today: ${fmt(totals.netBalanceDue)}*`,
      `Site Expenses: ${fmt(totals.totalExpenses)}`,
      `Job Profit (on ${fmt(contractValue)}): ${fmt(totals.netProfit)} (${totals.marginPct.toFixed(0)}%)`,
    ].join('\n')
  )}`;

  return (
    <ToolShell
      title={tx('Crew Daily Wage, Advances & Job Profit Tracker')}
      subtitle={tx('Track Baas and helper attendance (including half-days), mid-week cash advances, site expenses, and your net profit per job in LKR.')}
      actions={
        <>
          <CloudSaveButton
            kind="business"
            title={tx('Crew Sheet: {0}', [siteName])}
            payload={{ type: 'crew_ledger', siteName, weekLabel, contractValue, crew, expenses }}
          />
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
            className="blu-btn-outline !py-1.5 !px-3 !text-xs"
          >
            <MessageCircle className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            {tx('WhatsApp Wage Sheet')}
          </a>
          <button
            type="button"
            onClick={resetSample}
            aria-label={tx('Reset sample data')}
            className="blu-btn-outline !py-1.5 !px-2.5 !text-xs"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={downloadWagePdf}
            disabled={exporting}
            className="blu-btn-primary !py-1.5 !px-3.5 !text-xs"
          >
            <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
            {exporting ? tx('Generating PDF…') : tx('Download Wage PDF')}
          </button>
        </>
      }
    >
      {/* Top Job Profit Summary Strip */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-blu-border bg-white p-5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-blu-inkMuted">
            {tx('Net Cash Due to Crew')}
          </div>
          <div className="mt-1.5 font-display text-2xl font-extrabold text-blu-electric tabular-nums">
            {fmt(totals.netBalanceDue)}
          </div>
          <div className="mt-1 text-xs text-blu-inkSecondary tabular-nums">
            {tx('Gross {0} - Advances {1}', [fmt(totals.grossWages), fmt(totals.totalAdvances)])}
          </div>
        </div>

        <div className="rounded-2xl border border-blu-border bg-white p-5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-blu-inkMuted">
            {tx('Site Expenses & Materials')}
          </div>
          <div className="mt-1.5 font-display text-2xl font-extrabold text-blu-ink tabular-nums">
            {fmt(totals.totalExpenses)}
          </div>
          <div className="mt-1 text-xs text-blu-inkSecondary">
            {tx('{0} expense items logged', [expenses.length])}
          </div>
        </div>

        <div className="rounded-2xl border border-blu-border bg-white p-5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-blu-inkMuted">
            {tx('Total Job Outlay')}
          </div>
          <div className="mt-1.5 font-display text-2xl font-extrabold text-blu-ink tabular-nums">
            {fmt(totals.totalJobCost)}
          </div>
          <div className="mt-1 text-xs text-blu-inkSecondary tabular-nums">
            {tx('Contract Quote: {0}', [fmt(contractValue)])}
          </div>
        </div>

        <div className="rounded-2xl bg-blu-charcoal p-5 text-white">
          <div className="text-[11px] font-bold uppercase tracking-wider text-blu-sky">
            {tx('Contractor Net Profit')}
          </div>
          <div
            className={`mt-1.5 font-display text-2xl font-extrabold tabular-nums ${
              totals.netProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'
            }`}
          >
            {fmt(totals.netProfit)}
          </div>
          <div className="mt-1 text-xs text-blu-darkSecondary tabular-nums">
            {tx('Net Margin: {0}%', [totals.marginPct.toFixed(1)])}
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Job Header + Crew Attendance & Advances */}
        <div className="space-y-6 lg:col-span-8">
          <div className="blu-card p-5 sm:p-6">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label htmlFor="crew-site-name" className="text-xs font-semibold text-blu-ink">
                  {tx('Job / Site Name')}
                </label>
                <input
                  id="crew-site-name"
                  value={siteName}
                  onChange={(e) => setSiteName(e.target.value)}
                  className="blu-input mt-1 !py-2 !text-sm"
                />
              </div>
              <div>
                <label htmlFor="crew-contract" className="text-xs font-semibold text-blu-ink">
                  {tx('Quoted Job Value (LKR)')}
                </label>
                <input
                  id="crew-contract"
                  type="number"
                  min={0}
                  value={contractValue === 0 ? '' : contractValue}
                  onChange={(e) =>
                    setContractValue(e.target.value === '' ? 0 : Math.max(0, Number(e.target.value) || 0))
                  }
                  className="blu-input mt-1 !py-2 !text-sm font-bold tabular-nums"
                />
              </div>
            </div>
          </div>

          {/* Crew Attendance & Payout Cards */}
          <div className="blu-card p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="inline-flex items-center gap-2 font-display text-base font-bold text-blu-ink">
                <Users className="h-4 w-4 text-blu-electric" aria-hidden="true" />
                {tx('Crew Attendance & Advances ({0})', [crew.length])}
              </h2>
              <button
                type="button"
                onClick={() =>
                  setCrew((prev) => [
                    ...prev,
                    {
                      id: `w-${Date.now()}`,
                      name: '',
                      role: 'Helper',
                      dailyRate: 3500,
                      daysWorked: 1,
                      advancePaid: 0,
                    },
                  ])
                }
                className="inline-flex items-center gap-1 rounded-full bg-blu-charcoal px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blu-electric"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                {tx('Add Worker')}
              </button>
            </div>

            <div className="space-y-3">
              {crew.map((w, idx) => {
                const gross = Math.max(0, w.dailyRate) * Math.max(0, w.daysWorked);
                const balance = gross - Math.max(0, w.advancePaid);
                return (
                  <div
                    key={w.id}
                    className="rounded-2xl border border-blu-border bg-blu-warm/50 p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        aria-label={tx('Worker {0} name', [idx + 1])}
                        value={w.name}
                        placeholder={tx('Worker name…')}
                        onChange={(e) =>
                          setCrew((p) => p.map((x) => (x.id === w.id ? { ...x, name: e.target.value } : x)))
                        }
                        className="blu-input flex-1 min-w-[140px] !py-1.5 !text-xs font-semibold"
                      />
                      <input
                        aria-label={tx('Worker {0} role', [idx + 1])}
                        value={w.role}
                        placeholder={tx('Role (Baas / Helper)')}
                        onChange={(e) =>
                          setCrew((p) => p.map((x) => (x.id === w.id ? { ...x, role: e.target.value } : x)))
                        }
                        className="blu-input w-40 !py-1.5 !text-xs"
                      />
                      <button
                        type="button"
                        aria-label={tx('Remove {0}', [w.name || tx('worker')])}
                        onClick={() => setCrew((p) => p.filter((x) => x.id !== w.id))}
                        className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                      <div>
                        <label className="text-[10px] font-semibold text-blu-inkMuted">
                          {tx('Daily Rate (LKR)')}
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={w.dailyRate === 0 ? '' : w.dailyRate}
                          onChange={(e) =>
                            setCrew((p) =>
                              p.map((x) =>
                                x.id === w.id
                                  ? { ...x, dailyRate: e.target.value === '' ? 0 : Math.max(0, Number(e.target.value) || 0) }
                                  : x
                              )
                            )
                          }
                          className="blu-input mt-0.5 !py-1.5 !text-xs tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-semibold text-blu-inkMuted">
                          {tx('Days (0.5 steps)')}
                        </label>
                        <input
                          type="number"
                          min={0}
                          step={0.5}
                          value={w.daysWorked === 0 ? '' : w.daysWorked}
                          onChange={(e) =>
                            setCrew((p) =>
                              p.map((x) =>
                                x.id === w.id
                                  ? { ...x, daysWorked: e.target.value === '' ? 0 : Math.max(0, Number(e.target.value) || 0) }
                                  : x
                              )
                            )
                          }
                          className="blu-input mt-0.5 !py-1.5 !text-xs tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-semibold text-blu-inkMuted">
                          {tx('Advance Paid (LKR)')}
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={w.advancePaid === 0 ? '' : w.advancePaid}
                          onChange={(e) =>
                            setCrew((p) =>
                              p.map((x) =>
                                x.id === w.id
                                  ? { ...x, advancePaid: e.target.value === '' ? 0 : Math.max(0, Number(e.target.value) || 0) }
                                  : x
                              )
                            )
                          }
                          className="blu-input mt-0.5 !py-1.5 !text-xs tabular-nums"
                        />
                      </div>
                      <div className="flex flex-col justify-center rounded-xl bg-white px-3 py-1.5 border border-blu-border">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-blu-inkMuted">
                          {tx('Balance Due')}
                        </span>
                        <span
                          className={`font-display text-sm font-extrabold tabular-nums ${
                            balance >= 0 ? 'text-blu-electric' : 'text-rose-600'
                          }`}
                        >
                          {fmt(balance)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Site Expenses Ledger */}
        <div className="blu-card p-5 sm:p-6 space-y-4 lg:col-span-4 h-fit">
          <div className="flex items-center justify-between gap-2">
            <h2 className="inline-flex items-center gap-2 font-display text-base font-bold text-blu-ink">
              <Wallet className="h-4 w-4 text-blu-electric" aria-hidden="true" />
              {tx('Site Expenses')}
            </h2>
            <button
              type="button"
              onClick={() =>
                setExpenses((prev) => [
                  ...prev,
                  { id: `e-${Date.now()}`, label: '', amount: 0 },
                ])
              }
              className="inline-flex items-center gap-1 text-xs font-bold text-blu-electric hover:underline"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              {tx('Add Cost')}
            </button>
          </div>

          <div className="space-y-2.5">
            {expenses.map((exp, idx) => (
              <div key={exp.id} className="flex items-center gap-2">
                <input
                  aria-label={tx('Expense {0} description', [idx + 1])}
                  value={exp.label}
                  placeholder={tx('Hardware / Transport / Tea…')}
                  onChange={(e) =>
                    setExpenses((p) =>
                      p.map((x) => (x.id === exp.id ? { ...x, label: e.target.value } : x))
                    )
                  }
                  className="blu-input flex-1 !py-1.5 !text-xs"
                />
                <input
                  aria-label={tx('Expense {0} amount in LKR', [idx + 1])}
                  type="number"
                  min={0}
                  value={exp.amount === 0 ? '' : exp.amount}
                  onChange={(e) =>
                    setExpenses((p) =>
                      p.map((x) =>
                        x.id === exp.id
                          ? { ...x, amount: e.target.value === '' ? 0 : Math.max(0, Number(e.target.value) || 0) }
                          : x
                      )
                    )
                  }
                  className="blu-input w-24 !py-1.5 !text-xs text-right tabular-nums"
                />
                <button
                  type="button"
                  aria-label={tx('Remove expense')}
                  onClick={() => setExpenses((p) => p.filter((x) => x.id !== exp.id))}
                  className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>

          <div className="border-t border-blu-border pt-4 text-xs text-blu-inkMuted">
            {tx('Auto-saved locally on your device. Send your Saturday wage summary straight on WhatsApp or download a clean A4 PDF.')}
          </div>
        </div>
      </div>
    </ToolShell>
  );
}
