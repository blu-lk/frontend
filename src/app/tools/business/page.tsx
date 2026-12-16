'use client';

import { useEffect, useState } from 'react';
import { Calculator, Plus, Printer, Receipt, Trash2 } from 'lucide-react';
import { ToolShell } from '@/components/tools/ToolShell';
import { CloudSaveButton } from '@/components/tools/CloudSaveButton';
import { useAuth } from '@/lib/auth';
import { apiFetch } from '@/lib/api';
import type { ProfessionalProfileDetail } from '@/types/pro';

interface LineItem {
  id: string;
  description: string;
  qty: number;
  unitPrice: number;
}

export default function BusinessStudioPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState<'invoice' | 'calculators'>('invoice');
  const [proProfile, setProProfile] = useState<ProfessionalProfileDetail | null>(null);
  const [includeBluBranding, setIncludeBluBranding] = useState(false);
  const [issueDate, setIssueDate] = useState('');

  useEffect(() => {
    setIssueDate(new Date().toLocaleDateString('en-LK'));
  }, []);

  // Invoice / Quotation state
  const [docType, setDocType] = useState<'INVOICE' | 'QUOTATION'>('INVOICE');
  const [docNumber, setDocNumber] = useState('BLU-2026-001');
  const [currency, setCurrency] = useState<'LKR' | 'USD'>('LKR');
  const [fromName, setFromName] = useState('Your Trade Name or Company');
  const [fromDetails, setFromDetails] = useState('Colombo, Sri Lanka\n+94 77 000 0000');

  useEffect(() => {
    if (!user) return;
    apiFetch<{ profile: ProfessionalProfileDetail }>('/api/v1/me/profile')
      .then((res) => {
        if (res?.profile) setProProfile(res.profile);
      })
      .catch(() => {});
  }, [user]);

  const applyProfileDetails = () => {
    if (!proProfile) return;
    setFromName(proProfile.name || fromName);
    const lines = [
      proProfile.headline,
      proProfile.district ? `${proProfile.district}, Sri Lanka` : null,
      proProfile.phone || proProfile.whatsapp_number || null,
    ].filter(Boolean);
    if (lines.length) setFromDetails(lines.join('\n'));
  };
  const [toName, setToName] = useState('Client Name');
  const [toDetails, setToDetails] = useState('42 Galle Road, Colombo');
  const [taxRate, setTaxRate] = useState(0);
  const [discount, setDiscount] = useState(0);
  const [notes, setNotes] = useState('Thank you for your business. Payment due within 7 days.');
  const [items, setItems] = useState<LineItem[]>([
    { id: '1', description: 'AC Full Service & Chemical Wash', qty: 2, unitPrice: 6500 },
    { id: '2', description: 'Capacitor Replacement & Testing', qty: 1, unitPrice: 2800 },
  ]);

  // Calculator state
  const [cost, setCost] = useState(12000);
  const [revenue, setRevenue] = useState(18500);
  const [fixedCosts, setFixedCosts] = useState(150000);
  const [unitMargin, setUnitMargin] = useState(4500);
  const [workers, setWorkers] = useState(2);
  const [hours, setHours] = useState(4);
  const [hourlyRate, setHourlyRate] = useState(1800);
  const [materials, setMaterials] = useState(6500);
  const [markupPct, setMarkupPct] = useState(25);

  const subtotal = items.reduce((s, i) => s + Math.max(0, i.qty) * Math.max(0, i.unitPrice), 0);
  const safeDiscount = Math.max(0, discount || 0);
  const safeTaxRate = Math.max(0, Math.min(100, taxRate || 0));
  const afterDiscount = Math.max(0, subtotal - safeDiscount);
  const tax = (afterDiscount * safeTaxRate) / 100;
  const total = afterDiscount + tax;

  const fmt = (n: number) =>
    `${currency} ${n.toLocaleString('en-LK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const grossProfit = revenue - cost;
  const profitMargin = revenue > 0 ? (grossProfit / revenue) * 100 : 0;
  const markupRatio = cost > 0 ? (grossProfit / cost) * 100 : 0;
  const breakEvenUnits = unitMargin > 0 ? Math.ceil(Math.max(0, fixedCosts) / unitMargin) : null;
  const labourCost = Math.max(0, workers) * Math.max(0, hours) * Math.max(0, hourlyRate);
  const jobSubtotal = labourCost + Math.max(0, materials);
  const jobQuote = jobSubtotal * (1 + Math.max(0, markupPct) / 100);

  return (
    <ToolShell
      title="Blu Business & Invoice Studio"
      subtitle="Live print-ready LKR invoices, quotations, profit margin, break-even, and service job estimators."
      actions={
        <>
          <CloudSaveButton
            kind="business"
            title={`${docType} ${docNumber}: ${toName}`}
            payload={{ docType, docNumber, currency, fromName, fromDetails, toName, toDetails, taxRate: safeTaxRate, discount: safeDiscount, items, notes }}
          />
          {tab === 'invoice' && (
            <button
              onClick={() => window.print()}
              className="blu-btn-primary !py-1.5 !px-3.5 !text-xs"
            >
              <Printer className="h-3.5 w-3.5" /> Download PDF
            </button>
          )}
        </>
      }
    >
      <div className="flex gap-2 print:hidden">
        <button
          onClick={() => setTab('invoice')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold ${
            tab === 'invoice'
              ? 'bg-blu-ink text-white'
              : 'border border-blu-border bg-white text-blu-graphite'
          }`}
        >
          <Receipt className="h-4 w-4 text-blu-electric" /> Invoice & Quotation Builder
        </button>
        <button
          onClick={() => setTab('calculators')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold ${
            tab === 'calculators'
              ? 'bg-blu-ink text-white'
              : 'border border-blu-border bg-white text-blu-graphite'
          }`}
        >
          <Calculator className="h-4 w-4 text-blu-electric" /> Profit & Job Estimators
        </button>
      </div>

      {tab === 'invoice' ? (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          {/* Editor */}
          <div className="blu-card p-6 space-y-5 lg:col-span-6 print:hidden">
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label htmlFor="biz-doc-type" className="text-xs font-semibold text-blu-graphite">Document Type</label>
                <select
                  id="biz-doc-type"
                  value={docType}
                  onChange={(e) => setDocType(e.target.value as 'INVOICE' | 'QUOTATION')}
                  className="blu-input mt-1"
                >
                  <option value="INVOICE">Invoice</option>
                  <option value="QUOTATION">Quotation</option>
                </select>
              </div>
              <div>
                <label htmlFor="biz-doc-num" className="text-xs font-semibold text-blu-graphite">Number</label>
                <input
                  id="biz-doc-num"
                  value={docNumber}
                  onChange={(e) => setDocNumber(e.target.value)}
                  className="blu-input mt-1"
                />
              </div>
              <div>
                <label htmlFor="biz-currency" className="text-xs font-semibold text-blu-graphite">Currency</label>
                <select
                  id="biz-currency"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as 'LKR' | 'USD')}
                  className="blu-input mt-1"
                >
                  <option value="LKR">LKR (Rs.)</option>
                  <option value="USD">USD ($)</option>
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="biz-from-name" className="text-xs font-semibold text-blu-graphite">From (Your Business)</label>
                <input
                  id="biz-from-name"
                  value={fromName}
                  onChange={(e) => setFromName(e.target.value)}
                  className="blu-input mt-1"
                />
                <textarea
                  aria-label="Your business contact details"
                  rows={2}
                  value={fromDetails}
                  onChange={(e) => setFromDetails(e.target.value)}
                  className="blu-input mt-2 text-xs"
                />
              </div>
              <div>
                <label htmlFor="biz-to-name" className="text-xs font-semibold text-blu-graphite">Bill To (Client)</label>
                <input
                  id="biz-to-name"
                  value={toName}
                  onChange={(e) => setToName(e.target.value)}
                  className="blu-input mt-1"
                />
                <textarea
                  aria-label="Client billing details"
                  rows={2}
                  value={toDetails}
                  onChange={(e) => setToDetails(e.target.value)}
                  className="blu-input mt-2 text-xs"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-blu-muted">
                  Line Items
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setItems((prev) => [
                      ...prev,
                      { id: String(Date.now()), description: 'New Item', qty: 1, unitPrice: 1000 },
                    ])
                  }
                  className="inline-flex items-center gap-1 text-xs font-bold text-blu-action hover:underline"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Row
                </button>
              </div>

              <div className="mt-2 space-y-2">
                {items.map((item, idx) => (
                  <div key={item.id} className="grid grid-cols-12 gap-2 items-center">
                    <input
                      aria-label={`Line item ${idx + 1} description`}
                      value={item.description}
                      onChange={(e) =>
                        setItems((p) =>
                          p.map((x) => (x.id === item.id ? { ...x, description: e.target.value } : x))
                        )
                      }
                      className="blu-input col-span-6 !py-2 text-xs"
                    />
                    <input
                      aria-label={`Line item ${idx + 1} quantity`}
                      type="number"
                      min={1}
                      value={item.qty}
                      onChange={(e) =>
                        setItems((p) =>
                          p.map((x) => (x.id === item.id ? { ...x, qty: Math.max(0, Number(e.target.value) || 0) } : x))
                        )
                      }
                      className="blu-input col-span-2 !py-2 text-xs"
                    />
                    <input
                      aria-label={`Line item ${idx + 1} unit price`}
                      type="number"
                      min={0}
                      value={item.unitPrice}
                      onChange={(e) =>
                        setItems((p) =>
                          p.map((x) =>
                            x.id === item.id ? { ...x, unitPrice: Math.max(0, Number(e.target.value) || 0) } : x
                          )
                        )
                      }
                      className="blu-input col-span-3 !py-2 text-xs"
                    />
                    <button
                      type="button"
                      aria-label={`Remove ${item.description || 'line item'}`}
                      onClick={() => setItems((p) => p.filter((x) => x.id !== item.id))}
                      className="col-span-1 flex justify-center text-rose-500 hover:text-rose-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="biz-discount" className="text-xs font-semibold text-blu-graphite">Discount ({currency})</label>
                <input
                  id="biz-discount"
                  type="number"
                  min={0}
                  value={discount}
                  onChange={(e) => setDiscount(Math.max(0, Number(e.target.value) || 0))}
                  className="blu-input mt-1"
                />
              </div>
              <div>
                <label htmlFor="biz-tax" className="text-xs font-semibold text-blu-graphite">VAT / Tax (%)</label>
                <input
                  id="biz-tax"
                  type="number"
                  min={0}
                  max={50}
                  value={taxRate}
                  onChange={(e) => setTaxRate(Math.max(0, Math.min(100, Number(e.target.value) || 0)))}
                  className="blu-input mt-1"
                />
              </div>
            </div>

            <div>
              <label htmlFor="biz-notes" className="text-xs font-semibold text-blu-graphite">Footer Notes</label>
              <textarea
                id="biz-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="blu-input mt-1 text-xs"
              />
            </div>

            {proProfile && (
              <div className="rounded-xl border border-[#E5E7EB] bg-[#F7F6F2] p-3.5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#111318]">
                    Blu Professional Identity
                  </span>
                  <button
                    type="button"
                    onClick={applyProfileDetails}
                    className="text-xs font-semibold text-[#0055FF] hover:underline"
                  >
                    Fill from my profile
                  </button>
                </div>
                {proProfile.slug && (
                  <label className="flex items-start gap-2.5 text-xs text-[#525866] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={includeBluBranding}
                      onChange={(e) => setIncludeBluBranding(e.target.checked)}
                      className="mt-0.5 rounded border-[#D1D5DB] text-[#0055FF]"
                    />
                    <span>
                      Include my public Blu profile link (
                      <strong className="text-[#111318]">blu.lk/in/{proProfile.slug}</strong>) in
                      the printed document footer.
                    </span>
                  </label>
                )}
              </div>
            )}
          </div>

          {/* Live Print Preview */}
          <div className="blu-card p-8 lg:col-span-6 bg-white print:col-span-12 print:border-0 print:p-0 print:shadow-none">
            <div className="flex items-start justify-between border-b border-blu-border pb-6">
              <div>
                <div className="text-xl font-extrabold text-blu-ink">{fromName}</div>
                <p className="mt-1 whitespace-pre-line text-xs text-blu-muted">{fromDetails}</p>
              </div>
              <div className="text-right">
                <span className="inline-block rounded-lg bg-blu-ink px-3 py-1 text-xs font-extrabold tracking-widest text-white">
                  {docType}
                </span>
                <div className="mt-2 text-sm font-bold text-blu-ink">{docNumber}</div>
                <div className="text-xs text-blu-muted">{issueDate}</div>
              </div>
            </div>

            <div className="mt-6">
              <div className="text-[11px] font-bold uppercase tracking-wider text-blu-muted">
                Prepared For
              </div>
              <div className="mt-1 text-sm font-bold text-blu-ink">{toName}</div>
              <p className="whitespace-pre-line text-xs text-blu-readable">{toDetails}</p>
            </div>

            <table className="mt-6 w-full text-left text-xs">
              <thead>
                <tr className="border-b border-blu-border text-blu-muted">
                  <th className="py-2 font-semibold">Description</th>
                  <th className="py-2 text-right font-semibold">Qty</th>
                  <th className="py-2 text-right font-semibold">Rate</th>
                  <th className="py-2 text-right font-semibold">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-blu-border/60">
                {items.map((item) => (
                  <tr key={item.id}>
                    <td className="py-3 font-medium text-blu-ink">{item.description}</td>
                    <td className="py-3 text-right text-blu-readable">{item.qty}</td>
                    <td className="py-3 text-right text-blu-readable">{fmt(item.unitPrice)}</td>
                    <td className="py-3 text-right font-bold text-blu-ink">
                      {fmt(item.qty * item.unitPrice)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="mt-6 ml-auto max-w-xs space-y-2 border-t border-blu-border pt-4 text-xs">
              <div className="flex justify-between text-blu-readable">
                <span>Subtotal</span>
                <span>{fmt(subtotal)}</span>
              </div>
              {safeDiscount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Discount</span>
                  <span>-{fmt(safeDiscount)}</span>
                </div>
              )}
              {safeTaxRate > 0 && (
                <div className="flex justify-between text-blu-readable">
                  <span>Tax ({safeTaxRate}%)</span>
                  <span>{fmt(tax)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-blu-border pt-2 text-base font-extrabold text-blu-ink">
                <span>Total</span>
                <span>{fmt(total)}</span>
              </div>
            </div>

            {notes && (
              <p className="mt-8 border-t border-blu-border pt-4 text-xs text-blu-muted">{notes}</p>
            )}
            {includeBluBranding && proProfile?.slug && (
              <p className="mt-3 text-[11px] font-medium text-[#0055FF]">
                Verified Professional Profile: blu.lk/in/{proProfile.slug}
              </p>
            )}
          </div>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 md:grid-cols-3">
          {/* Margin & Markup */}
          <div className="blu-card p-6 space-y-4">
            <h2 className="text-lg font-extrabold text-blu-ink">Profit Margin & Markup</h2>
            <div>
              <label className="text-xs font-semibold text-blu-graphite">Cost (LKR)</label>
              <input
                type="number"
                value={cost}
                onChange={(e) => setCost(Number(e.target.value) || 0)}
                className="blu-input mt-1"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-blu-graphite">Selling Price (LKR)</label>
              <input
                type="number"
                value={revenue}
                onChange={(e) => setRevenue(Number(e.target.value) || 0)}
                className="blu-input mt-1"
              />
            </div>
            <div className="rounded-2xl bg-blu-ink p-4 text-white space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-blu-inverseMuted">Gross Profit</span>
                <span className="font-bold">LKR {grossProfit.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-blu-inverseMuted">Margin</span>
                <span className="font-bold text-blu-actionDark">{profitMargin.toFixed(1)}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-blu-inverseMuted">Markup</span>
                <span className="font-bold text-emerald-300">{markupRatio.toFixed(1)}%</span>
              </div>
            </div>
          </div>

          {/* Break-even */}
          <div className="blu-card p-6 space-y-4">
            <h2 className="text-lg font-extrabold text-blu-ink">Break-Even Calculator</h2>
            <div>
              <label className="text-xs font-semibold text-blu-graphite">Monthly Fixed Costs (LKR)</label>
              <input
                type="number"
                value={fixedCosts}
                onChange={(e) => setFixedCosts(Number(e.target.value) || 0)}
                className="blu-input mt-1"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-blu-graphite">Profit per Job / Unit (LKR)</label>
              <input
                type="number"
                value={unitMargin}
                onChange={(e) => setUnitMargin(Number(e.target.value) || 0)}
                className="blu-input mt-1"
              />
            </div>
            <div className="rounded-2xl bg-blu-ink p-4 text-white">
              <div className="text-xs text-blu-inverseMuted">Jobs needed to break even</div>
              {breakEvenUnits === null ? (
                <div className="mt-1 text-base font-bold text-rose-400">
                  Unreachable: profit per job must be greater than LKR 0
                </div>
              ) : (
                <div className="mt-1 text-3xl font-extrabold text-blu-actionDark tabular-nums">
                  {breakEvenUnits.toLocaleString()} jobs
                </div>
              )}
            </div>
          </div>

          {/* Job Cost Estimator */}
          <div className="blu-card p-6 space-y-3">
            <h2 className="text-lg font-extrabold text-blu-ink">Service Job Estimator</h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-blu-graphite">Technicians</label>
                <input
                  type="number"
                  value={workers}
                  onChange={(e) => setWorkers(Number(e.target.value) || 0)}
                  className="blu-input mt-1"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-blu-graphite">Hours</label>
                <input
                  type="number"
                  value={hours}
                  onChange={(e) => setHours(Number(e.target.value) || 0)}
                  className="blu-input mt-1"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-blu-graphite">Rate / hr (LKR)</label>
                <input
                  type="number"
                  value={hourlyRate}
                  onChange={(e) => setHourlyRate(Number(e.target.value) || 0)}
                  className="blu-input mt-1"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-blu-graphite">Materials (LKR)</label>
                <input
                  type="number"
                  value={materials}
                  onChange={(e) => setMaterials(Number(e.target.value) || 0)}
                  className="blu-input mt-1"
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-blu-graphite">Markup (%): {markupPct}%</label>
              <input
                type="range"
                min={0}
                max={100}
                value={markupPct}
                onChange={(e) => setMarkupPct(Number(e.target.value))}
                className="mt-1 w-full accent-blu-electric"
              />
            </div>
            <div className="rounded-2xl bg-blu-ink p-4 text-white space-y-1 text-sm">
              <div className="flex justify-between text-xs text-blu-inverseMuted">
                <span>Labour + Materials</span>
                <span>LKR {jobSubtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-lg font-extrabold text-blu-actionDark">
                <span>Client Quote</span>
                <span>LKR {Math.round(jobQuote).toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </ToolShell>
  );
}
