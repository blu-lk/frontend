'use client';

import { useEffect, useState } from 'react';
import { useT } from '@/lib/i18n';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import {
  Calculator,
  FileDown,
  MessageCircle,
  Plus,
  Printer,
  Receipt,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { ToolShell } from '@/components/tools/ToolShell';
import { CloudSaveButton } from '@/components/tools/CloudSaveButton';
import { useAuth } from '@/lib/auth';
import { apiFetch } from '@/lib/api';
import type { ProfessionalProfileDetail } from '@/types/pro';

interface LineItem {
  id: string;
  description: string;
  qty: number;
  unit: string;
  unitPrice: number;
}

const UNITS = ['job', 'pcs', 'm', 'ft', 'sqft', 'days', 'hrs', 'bags', 'cubes'];

function cleanPdfText(value: string): string {
  return value.replace(/[^\x20-\x7E\xA0-\xFF]/g, ' ').replace(/\s+/g, ' ').trim();
}

function wrapPdfText(text: string, maxChars: number): string[] {
  const words = cleanPdfText(text).split(' ').filter(Boolean);
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    if ((cur ? `${cur} ${w}` : w).length <= maxChars) {
      cur = cur ? `${cur} ${w}` : w;
    } else {
      if (cur) lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

export default function BusinessStudioPage() {
  const tx = useT();
  const { user } = useAuth();
  const [tab, setTab] = useState<'invoice' | 'calculators'>('invoice');
  const [proProfile, setProProfile] = useState<ProfessionalProfileDetail | null>(null);
  const [includeBluBranding, setIncludeBluBranding] = useState(true);
  const [issueDate, setIssueDate] = useState('');
  const [exportingPdf, setExportingPdf] = useState(false);

  // Invoice / Quotation state
  const [docType, setDocType] = useState<'INVOICE' | 'QUOTATION'>('QUOTATION');
  const [docNumber, setDocNumber] = useState('BLU-001');
  const [currency, setCurrency] = useState<'LKR' | 'USD'>('LKR');
  const [fromName, setFromName] = useState('Your Trade Name or Company');
  const [fromDetails, setFromDetails] = useState('Colombo, Sri Lanka\n+94 77 000 0000');
  const [toName, setToName] = useState('Client Name');
  const [toDetails, setToDetails] = useState('42 Galle Road, Colombo');
  const [paymentDetails, setPaymentDetails] = useState(
    'Cash / Bank Transfer / LankaQR · Bank: Commercial Bank · Acc: 0000 0000 00'
  );
  const [taxRate, setTaxRate] = useState(0);
  const [discount, setDiscount] = useState(0);
  const [notes, setNotes] = useState('Quotation valid for 14 days. 50% advance on material purchase, balance on completion.');
  const [items, setItems] = useState<LineItem[]>([
    { id: '1', description: 'AC Full Service & Chemical Wash', qty: 2, unit: 'pcs', unitPrice: 6500 },
    { id: '2', description: 'Inverter Capacitor Replacement & Testing', qty: 1, unit: 'job', unitPrice: 2800 },
  ]);

  // Calculator state
  const [cost, setCost] = useState(12000);
  const [revenue, setRevenue] = useState(18500);
  const [fixedCosts, setFixedCosts] = useState(150000);
  const [unitMargin, setUnitMargin] = useState(4500);
  const [workers, setWorkers] = useState(2);
  const [hours, setHours] = useState(8);
  const [hourlyRate, setHourlyRate] = useState(750);
  const [materials, setMaterials] = useState(6500);
  const [markupPct, setMarkupPct] = useState(25);

  useEffect(() => {
    const now = new Date();
    setIssueDate(now.toLocaleDateString('en-LK'));
    setDocNumber(`BLU-${now.getFullYear()}-001`);
  }, []);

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
      proProfile.whatsapp_number || proProfile.phone || null,
    ].filter(Boolean);
    if (lines.length) setFromDetails(lines.join('\n'));
  };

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

  async function downloadDocumentPdf() {
    setExportingPdf(true);
    try {
      const pdfDoc = await PDFDocument.create();
      const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
      const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);

      let page = pdfDoc.addPage([595, 842]); // A4 Portrait
      const W = 595;
      const H = 842;
      const M = 46;
      let y = H - 52;

      const navy = rgb(25 / 255, 52 / 255, 95 / 255);
      const royal = rgb(50 / 255, 104 / 255, 198 / 255);
      const slate = rgb(74 / 255, 93 / 255, 122 / 255);
      const border = rgb(212 / 255, 226 / 255, 247 / 255);
      const ice = rgb(237 / 255, 243 / 255, 255 / 255);

      // Top brand accent bar
      page.drawRectangle({ x: 0, y: H - 7, width: W, height: 7, color: royal });

      // Header left: Business info
      page.drawText(cleanPdfText(fromName || 'Trade Business').slice(0, 42), {
        x: M,
        y,
        size: 19,
        font: fontBold,
        color: navy,
      });

      // Header right: Badge + Doc Number + Date
      page.drawRectangle({ x: W - M - 122, y: y - 4, width: 122, height: 24, color: navy });
      page.drawText(docType, {
        x: W - M - 110,
        y: y + 4,
        size: 10,
        font: fontBold,
        color: rgb(1, 1, 1),
      });
      page.drawText(cleanPdfText(docNumber), {
        x: W - M - 122,
        y: y - 22,
        size: 10.5,
        font: fontBold,
        color: navy,
      });
      if (issueDate) {
        page.drawText(`Date: ${cleanPdfText(issueDate)}`, {
          x: W - M - 122,
          y: y - 36,
          size: 9,
          font: fontRegular,
          color: slate,
        });
      }

      y -= 20;
      for (const line of fromDetails.split('\n').slice(0, 4)) {
        if (!line.trim()) continue;
        page.drawText(cleanPdfText(line).slice(0, 56), {
          x: M,
          y,
          size: 9.5,
          font: fontRegular,
          color: slate,
        });
        y -= 13;
      }

      y = Math.min(y - 16, H - 128);
      page.drawLine({ start: { x: M, y }, end: { x: W - M, y }, thickness: 1, color: border });
      y -= 22;

      // Client info panel
      page.drawRectangle({
        x: M,
        y: y - 44,
        width: W - M * 2,
        height: 54,
        color: ice,
        borderColor: border,
        borderWidth: 0.8,
      });
      page.drawText('PREPARED FOR', { x: M + 12, y: y - 4, size: 8, font: fontBold, color: royal });
      page.drawText(cleanPdfText(toName || 'Client').slice(0, 62), {
        x: M + 12,
        y: y - 19,
        size: 11.5,
        font: fontBold,
        color: navy,
      });
      page.drawText(cleanPdfText(toDetails.replace(/\n/g, ' · ')).slice(0, 82), {
        x: M + 12,
        y: y - 34,
        size: 9,
        font: fontRegular,
        color: slate,
      });
      y -= 68;

      // Table Header
      page.drawRectangle({ x: M, y: y - 6, width: W - M * 2, height: 22, color: navy });
      page.drawText('DESCRIPTION', { x: M + 10, y: y + 1, size: 8.5, font: fontBold, color: rgb(1, 1, 1) });
      page.drawText('QTY', { x: 315, y: y + 1, size: 8.5, font: fontBold, color: rgb(1, 1, 1) });
      page.drawText('RATE', { x: 378, y: y + 1, size: 8.5, font: fontBold, color: rgb(1, 1, 1) });
      page.drawText('AMOUNT', { x: 468, y: y + 1, size: 8.5, font: fontBold, color: rgb(1, 1, 1) });
      y -= 24;

      const ensureSpace = (minY: number) => {
        if (y < minY) {
          page = pdfDoc.addPage([W, H]);
          y = H - 56;
        }
      };

      for (const item of items) {
        ensureSpace(120);
        const descLines = wrapPdfText(item.description || 'Line Item', 42).slice(0, 2);
        const rowH = Math.max(22, descLines.length * 13 + 8);
        descLines.forEach((dl, idx) => {
          page.drawText(dl, { x: M + 10, y: y - idx * 13, size: 9.5, font: fontRegular, color: navy });
        });
        page.drawText(`${item.qty} ${cleanPdfText(item.unit)}`, {
          x: 315,
          y,
          size: 9.5,
          font: fontRegular,
          color: slate,
        });
        page.drawText(cleanPdfText(fmt(item.unitPrice)), {
          x: 378,
          y,
          size: 9.2,
          font: fontRegular,
          color: slate,
        });
        page.drawText(cleanPdfText(fmt(Math.max(0, item.qty) * Math.max(0, item.unitPrice))), {
          x: 468,
          y,
          size: 9.5,
          font: fontBold,
          color: navy,
        });
        y -= rowH;
        page.drawLine({ start: { x: M, y: y + 10 }, end: { x: W - M, y: y + 10 }, thickness: 0.6, color: border });
      }

      // Totals Box
      ensureSpace(170);
      y -= 6;
      const totX = 340;
      page.drawText('Subtotal', { x: totX, y, size: 9.5, font: fontRegular, color: slate });
      page.drawText(cleanPdfText(fmt(subtotal)), { x: 455, y, size: 9.5, font: fontBold, color: navy });
      y -= 16;

      if (safeDiscount > 0) {
        page.drawText('Discount', { x: totX, y, size: 9.5, font: fontRegular, color: slate });
        page.drawText(`-${cleanPdfText(fmt(safeDiscount))}`, {
          x: 455,
          y,
          size: 9.5,
          font: fontRegular,
          color: rgb(5 / 255, 150 / 255, 105 / 255),
        });
        y -= 16;
      }

      if (safeTaxRate > 0) {
        page.drawText(`Tax (${safeTaxRate}%)`, { x: totX, y, size: 9.5, font: fontRegular, color: slate });
        page.drawText(cleanPdfText(fmt(tax)), { x: 455, y, size: 9.5, font: fontRegular, color: navy });
        y -= 16;
      }

      page.drawRectangle({ x: totX - 10, y: y - 10, width: W - M - totX + 10, height: 28, color: ice });
      page.drawText('TOTAL', { x: totX, y: y, size: 11, font: fontBold, color: navy });
      page.drawText(cleanPdfText(fmt(total)), { x: 448, y: y, size: 11.5, font: fontBold, color: royal });
      y -= 38;

      // Payment Details
      if (paymentDetails.trim()) {
        ensureSpace(95);
        page.drawText('PAYMENT DETAILS', { x: M, y, size: 8.5, font: fontBold, color: royal });
        y -= 14;
        for (const line of wrapPdfText(paymentDetails, 86).slice(0, 3)) {
          page.drawText(line, { x: M, y, size: 9.5, font: fontRegular, color: navy });
          y -= 13;
        }
        y -= 10;
      }

      // Notes
      if (notes.trim()) {
        ensureSpace(75);
        page.drawText('NOTES & TERMS', { x: M, y, size: 8.5, font: fontBold, color: slate });
        y -= 14;
        for (const line of wrapPdfText(notes, 88).slice(0, 3)) {
          page.drawText(line, { x: M, y, size: 9, font: fontRegular, color: slate });
          y -= 13;
        }
      }

      // Footer
      page.drawLine({ start: { x: M, y: 48 }, end: { x: W - M, y: 48 }, thickness: 0.7, color: border });
      const footText =
        includeBluBranding && proProfile?.slug
          ? `Verified BLU Professional Profile: blu.lk/in/${proProfile.slug}`
          : 'Prepared with BLU Trade Toolkit (blu.lk/tools/business)';
      page.drawText(cleanPdfText(footText), {
        x: M,
        y: 32,
        size: 8.5,
        font: fontBold,
        color: royal,
      });

      const bytes = await pdfDoc.save();
      const url = URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `${docNumber.toLowerCase().replace(/[^a-z0-9-]+/g, '-')}-${docType.toLowerCase()}.pdf`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    } finally {
      setExportingPdf(false);
    }
  }

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(
    [
      `*${docType} ${docNumber}*`,
      `From: ${fromName}`,
      `For: ${toName}`,
      '',
      ...items.map(
        (i, idx) =>
          `${idx + 1}. ${i.description} (${i.qty} ${i.unit} x ${fmt(i.unitPrice)}) = ${fmt(i.qty * i.unitPrice)}`
      ),
      '',
      ...(safeDiscount > 0 ? [`Discount: -${fmt(safeDiscount)}`] : []),
      ...(safeTaxRate > 0 ? [`Tax (${safeTaxRate}%): ${fmt(tax)}`] : []),
      `*TOTAL: ${fmt(total)}*`,
      ...(paymentDetails.trim() ? [`Payment: ${paymentDetails.trim()}`] : []),
      ...(notes.trim() ? [`Notes: ${notes.trim()}`] : []),
      ...(includeBluBranding && proProfile?.slug ? [`BLU Profile: https://blu.lk/in/${proProfile.slug}`] : []),
    ].join('\n')
  )}`;

  return (
    <ToolShell
      title={tx('BLU Invoices & Quotations Studio')}
      subtitle={tx('Create downloadable A4 LKR quotations and invoices with Sri Lankan bank details, WhatsApp sharing, and job margin calculators.')}
      actions={
        <>
          <CloudSaveButton
            kind="business"
            title={`${docType} ${docNumber}: ${toName}`}
            payload={{
              docType,
              docNumber,
              currency,
              fromName,
              fromDetails,
              toName,
              toDetails,
              paymentDetails,
              taxRate: safeTaxRate,
              discount: safeDiscount,
              items,
              notes,
            }}
          />
          {tab === 'invoice' && (
            <>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="blu-btn-outline !py-1.5 !px-3 !text-xs"
              >
                <MessageCircle className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                {tx('Send on WhatsApp')}
              </a>
              <button
                type="button"
                onClick={downloadDocumentPdf}
                disabled={exportingPdf}
                className="blu-btn-primary !py-1.5 !px-3.5 !text-xs"
              >
                <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                {exportingPdf ? tx('Generating PDF…') : tx('Download A4 PDF')}
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                aria-label={tx('Print document')}
                className="blu-btn-outline !py-1.5 !px-2.5 !text-xs"
              >
                <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </>
          )}
        </>
      }
    >
      <div className="flex flex-wrap gap-2 print:hidden">
        <button
          type="button"
          onClick={() => setTab('invoice')}
          className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
            tab === 'invoice'
              ? 'bg-blu-charcoal text-white'
              : 'border border-blu-border bg-white text-blu-inkSecondary hover:border-blu-ink'
          }`}
        >
          <Receipt className="h-3.5 w-3.5 text-blu-sky" aria-hidden="true" />
          {tx('Invoice & Quotation Builder')}
        </button>
        <button
          type="button"
          onClick={() => setTab('calculators')}
          className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
            tab === 'calculators'
              ? 'bg-blu-charcoal text-white'
              : 'border border-blu-border bg-white text-blu-inkSecondary hover:border-blu-ink'
          }`}
        >
          <Calculator className="h-3.5 w-3.5 text-blu-electric" aria-hidden="true" />
          {tx('Profit & Job Quote Estimators')}
        </button>
      </div>

      {tab === 'invoice' ? (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          {/* Editor */}
          <div className="blu-card p-5 sm:p-6 space-y-5 lg:col-span-6 print:hidden">
            {proProfile && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-blu-border bg-blu-ice p-3">
                <span className="text-xs font-semibold text-blu-ink">
                  {tx('Signed in as {0}', [proProfile.name])}
                </span>
                <button
                  type="button"
                  onClick={applyProfileDetails}
                  className="inline-flex items-center gap-1 text-xs font-bold text-blu-electric hover:underline"
                >
                  <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  {tx('Fill from my BLU Profile')}
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label htmlFor="biz-doc-type" className="text-xs font-semibold text-blu-ink">
                  {tx('Document Type')}
                </label>
                <select
                  id="biz-doc-type"
                  value={docType}
                  onChange={(e) => setDocType(e.target.value as 'INVOICE' | 'QUOTATION')}
                  className="blu-input mt-1 !py-2 !text-xs"
                >
                  <option value="QUOTATION">{tx('Quotation')}</option>
                  <option value="INVOICE">{tx('Invoice')}</option>
                </select>
              </div>
              <div>
                <label htmlFor="biz-doc-num" className="text-xs font-semibold text-blu-ink">
                  {tx('Reference No.')}
                </label>
                <input
                  id="biz-doc-num"
                  value={docNumber}
                  onChange={(e) => setDocNumber(e.target.value)}
                  className="blu-input mt-1 !py-2 !text-xs font-mono"
                />
              </div>
              <div>
                <label htmlFor="biz-currency" className="text-xs font-semibold text-blu-ink">
                  {tx('Currency')}
                </label>
                <select
                  id="biz-currency"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as 'LKR' | 'USD')}
                  className="blu-input mt-1 !py-2 !text-xs"
                >
                  <option value="LKR">{tx('LKR (Rs.)')}</option>
                  <option value="USD">{tx('USD ($)')}</option>
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="biz-from-name" className="text-xs font-semibold text-blu-ink">
                  {tx('From (Your Trade / Company)')}
                </label>
                <input
                  id="biz-from-name"
                  value={fromName}
                  onChange={(e) => setFromName(e.target.value)}
                  className="blu-input mt-1 !py-2 !text-xs"
                />
                <textarea
                  aria-label={tx('Your business contact details')}
                  rows={2}
                  value={fromDetails}
                  onChange={(e) => setFromDetails(e.target.value)}
                  className="blu-input mt-2 !py-2 !text-xs"
                />
              </div>
              <div>
                <label htmlFor="biz-to-name" className="text-xs font-semibold text-blu-ink">
                  {tx('Bill To (Client)')}
                </label>
                <input
                  id="biz-to-name"
                  value={toName}
                  onChange={(e) => setToName(e.target.value)}
                  className="blu-input mt-1 !py-2 !text-xs"
                />
                <textarea
                  aria-label={tx('Client billing details')}
                  rows={2}
                  value={toDetails}
                  onChange={(e) => setToDetails(e.target.value)}
                  className="blu-input mt-2 !py-2 !text-xs"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-blu-inkMuted">
                  {tx('Line Items')}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setItems((prev) => [
                      ...prev,
                      { id: String(Date.now()), description: '', qty: 1, unit: 'job', unitPrice: 0 },
                    ])
                  }
                  className="inline-flex items-center gap-1 text-xs font-bold text-blu-electric hover:underline"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  {tx('Add Row')}
                </button>
              </div>

              <div className="mt-2.5 space-y-2.5">
                {items.map((item, idx) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-blu-border bg-blu-warm/50 p-2.5 space-y-2"
                  >
                    <div className="flex items-center gap-2">
                      <input
                        aria-label={tx('Line item {0} description', [idx + 1])}
                        value={item.description}
                        placeholder={tx('Work item or material description…')}
                        onChange={(e) =>
                          setItems((p) =>
                            p.map((x) => (x.id === item.id ? { ...x, description: e.target.value } : x))
                          )
                        }
                        className="blu-input flex-1 !py-1.5 !text-xs"
                      />
                      <button
                        type="button"
                        aria-label={tx('Remove {0}', [item.description || tx('line item')])}
                        onClick={() => setItems((p) => p.filter((x) => x.id !== item.id))}
                        className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50 hover:text-rose-700"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="text-[10px] font-semibold text-blu-inkMuted">{tx('Qty')}</label>
                        <input
                          aria-label={tx('Line item {0} quantity', [idx + 1])}
                          type="number"
                          min={0}
                          step="any"
                          value={item.qty === 0 ? '' : item.qty}
                          onChange={(e) =>
                            setItems((p) =>
                              p.map((x) =>
                                x.id === item.id
                                  ? { ...x, qty: e.target.value === '' ? 0 : Math.max(0, Number(e.target.value) || 0) }
                                  : x
                              )
                            )
                          }
                          className="blu-input mt-0.5 !py-1.5 !text-xs tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-semibold text-blu-inkMuted">{tx('Unit')}</label>
                        <select
                          aria-label={tx('Line item {0} unit', [idx + 1])}
                          value={item.unit}
                          onChange={(e) =>
                            setItems((p) =>
                              p.map((x) => (x.id === item.id ? { ...x, unit: e.target.value } : x))
                            )
                          }
                          className="blu-input mt-0.5 !py-1.5 !text-xs"
                        >
                          {UNITS.map((u) => (
                            <option key={u} value={u}>
                              {u}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="text-[10px] font-semibold text-blu-inkMuted">
                          {tx('Unit Rate ({0})', [currency])}
                        </label>
                        <input
                          aria-label={tx('Line item {0} unit price', [idx + 1])}
                          type="number"
                          min={0}
                          step="any"
                          value={item.unitPrice === 0 ? '' : item.unitPrice}
                          onChange={(e) =>
                            setItems((p) =>
                              p.map((x) =>
                                x.id === item.id
                                  ? {
                                      ...x,
                                      unitPrice:
                                        e.target.value === '' ? 0 : Math.max(0, Number(e.target.value) || 0),
                                    }
                                  : x
                              )
                            )
                          }
                          className="blu-input mt-0.5 !py-1.5 !text-xs tabular-nums"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="biz-discount" className="text-xs font-semibold text-blu-ink">
                  {tx('Discount ({0})', [currency])}
                </label>
                <input
                  id="biz-discount"
                  type="number"
                  min={0}
                  value={discount === 0 ? '' : discount}
                  onChange={(e) =>
                    setDiscount(e.target.value === '' ? 0 : Math.max(0, Number(e.target.value) || 0))
                  }
                  placeholder="0"
                  className="blu-input mt-1 !py-2 !text-xs tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="biz-tax" className="text-xs font-semibold text-blu-ink">
                  {tx('VAT / Tax (%)')}
                </label>
                <input
                  id="biz-tax"
                  type="number"
                  min={0}
                  max={50}
                  value={taxRate === 0 ? '' : taxRate}
                  onChange={(e) =>
                    setTaxRate(
                      e.target.value === '' ? 0 : Math.max(0, Math.min(100, Number(e.target.value) || 0))
                    )
                  }
                  placeholder="0"
                  className="blu-input mt-1 !py-2 !text-xs tabular-nums"
                />
              </div>
            </div>

            <div>
              <label htmlFor="biz-payment" className="text-xs font-semibold text-blu-ink">
                {tx('Bank Account / Payment Instructions')}
              </label>
              <input
                id="biz-payment"
                value={paymentDetails}
                onChange={(e) => setPaymentDetails(e.target.value)}
                placeholder={tx('e.g. Bank name, branch, account number, or Cash / LankaQR…')}
                className="blu-input mt-1 !py-2 !text-xs"
              />
            </div>

            <div>
              <label htmlFor="biz-notes" className="text-xs font-semibold text-blu-ink">
                {tx('Footer Notes & Validity')}
              </label>
              <textarea
                id="biz-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="blu-input mt-1 !py-2 !text-xs"
              />
            </div>

            {proProfile?.slug && (
              <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-blu-border bg-blu-warm p-3 text-xs text-blu-inkSecondary">
                <input
                  type="checkbox"
                  checked={includeBluBranding}
                  onChange={(e) => setIncludeBluBranding(e.target.checked)}
                  className="mt-0.5 rounded accent-blu-electric"
                />
                <span>
                  {tx('Include my public BLU profile link (')}
                  <strong className="text-blu-ink">blu.lk/in/{proProfile.slug}</strong>
                  {tx(') in the exported PDF & WhatsApp quote.')}
                </span>
              </label>
            )}
          </div>

          {/* Live A4 Preview */}
          <div className="blu-card overflow-hidden bg-white lg:col-span-6 print:col-span-12 print:border-0 print:shadow-none">
            <div className="h-1.5 w-full bg-blu-electric" />
            <div className="p-6 sm:p-8 print:p-0">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-blu-border pb-5">
                <div>
                  <div className="font-display text-xl font-extrabold text-blu-ink">{fromName}</div>
                  <p className="mt-1 whitespace-pre-line text-xs text-blu-inkMuted">{fromDetails}</p>
                </div>
                <div className="text-right">
                  <span className="inline-block rounded-lg bg-blu-charcoal px-3 py-1 text-xs font-extrabold tracking-widest text-white">
                    {docType}
                  </span>
                  <div className="mt-2 font-mono text-sm font-bold text-blu-ink">{docNumber}</div>
                  <div className="text-xs text-blu-inkMuted">{issueDate}</div>
                </div>
              </div>

              <div className="mt-5 rounded-xl border border-blu-border bg-blu-ice/60 p-4">
                <div className="text-[10px] font-bold uppercase tracking-wider text-blu-electric">
                  {tx('Prepared For')}
                </div>
                <div className="mt-1 text-sm font-bold text-blu-ink">{toName}</div>
                <p className="whitespace-pre-line text-xs text-blu-inkSecondary">{toDetails}</p>
              </div>

              <div className="mt-6 overflow-x-auto">
                <table className="w-full min-w-[380px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-blu-border text-blu-inkMuted">
                      <th className="py-2 font-semibold">{tx('Description')}</th>
                      <th className="py-2 text-right font-semibold">{tx('Qty')}</th>
                      <th className="py-2 text-right font-semibold">{tx('Rate')}</th>
                      <th className="py-2 text-right font-semibold">{tx('Amount')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-blu-border/60">
                    {items.map((item) => (
                      <tr key={item.id}>
                        <td className="py-3 pr-2 font-medium text-blu-ink">
                          {item.description || tx('Line Item')}
                        </td>
                        <td className="py-3 text-right text-blu-inkSecondary tabular-nums">
                          {item.qty} {item.unit}
                        </td>
                        <td className="py-3 text-right text-blu-inkSecondary tabular-nums">
                          {fmt(item.unitPrice)}
                        </td>
                        <td className="py-3 text-right font-bold text-blu-ink tabular-nums">
                          {fmt(Math.max(0, item.qty) * Math.max(0, item.unitPrice))}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-6 ml-auto max-w-xs space-y-2 border-t border-blu-border pt-4 text-xs">
                <div className="flex justify-between text-blu-inkSecondary">
                  <span>{tx('Subtotal')}</span>
                  <span className="tabular-nums">{fmt(subtotal)}</span>
                </div>
                {safeDiscount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>{tx('Discount')}</span>
                    <span className="tabular-nums">-{fmt(safeDiscount)}</span>
                  </div>
                )}
                {safeTaxRate > 0 && (
                  <div className="flex justify-between text-blu-inkSecondary">
                    <span>{tx('Tax ({0}%)', [safeTaxRate])}</span>
                    <span className="tabular-nums">{fmt(tax)}</span>
                  </div>
                )}
                <div className="flex justify-between rounded-xl bg-blu-ice px-3 py-2.5 text-base font-extrabold text-blu-ink">
                  <span>{tx('Total')}</span>
                  <span className="text-blu-electric tabular-nums">{fmt(total)}</span>
                </div>
              </div>

              {paymentDetails.trim() && (
                <div className="mt-6 rounded-xl border border-blu-border bg-blu-warm p-3.5 text-xs">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-blu-electric">
                    {tx('Payment Details')}
                  </div>
                  <p className="mt-1 font-medium text-blu-ink">{paymentDetails}</p>
                </div>
              )}

              {notes.trim() && (
                <p className="mt-5 border-t border-blu-border pt-4 text-xs text-blu-inkMuted">{notes}</p>
              )}
              {includeBluBranding && proProfile?.slug && (
                <p className="mt-3 text-[11px] font-semibold text-blu-electric">
                  {tx('Verified BLU Professional Profile: blu.lk/in/{0}', [proProfile.slug])}
                </p>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 md:grid-cols-3">
          {/* Margin & Markup */}
          <div className="blu-card p-6 space-y-4">
            <h2 className="font-display text-lg font-extrabold text-blu-ink">
              {tx('Profit Margin & Markup')}
            </h2>
            <div>
              <label htmlFor="calc-cost" className="text-xs font-semibold text-blu-ink">
                {tx('Job Cost (LKR)')}
              </label>
              <input
                id="calc-cost"
                type="number"
                min={0}
                value={cost}
                onChange={(e) => setCost(Math.max(0, Number(e.target.value) || 0))}
                className="blu-input mt-1 tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="calc-rev" className="text-xs font-semibold text-blu-ink">
                {tx('Client Price (LKR)')}
              </label>
              <input
                id="calc-rev"
                type="number"
                min={0}
                value={revenue}
                onChange={(e) => setRevenue(Math.max(0, Number(e.target.value) || 0))}
                className="blu-input mt-1 tabular-nums"
              />
            </div>
            <div className="rounded-2xl bg-blu-charcoal p-4 text-white space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-blu-darkSecondary">{tx('Gross Profit')}</span>
                <span className="font-bold tabular-nums">{tx('LKR {0}', [grossProfit.toLocaleString()])}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-blu-darkSecondary">{tx('Margin')}</span>
                <span className="font-bold text-blu-sky tabular-nums">{profitMargin.toFixed(1)}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-blu-darkSecondary">{tx('Markup')}</span>
                <span className="font-bold text-emerald-300 tabular-nums">{markupRatio.toFixed(1)}%</span>
              </div>
            </div>
          </div>

          {/* Break-even */}
          <div className="blu-card p-6 space-y-4">
            <h2 className="font-display text-lg font-extrabold text-blu-ink">
              {tx('Monthly Break-Even')}
            </h2>
            <div>
              <label htmlFor="calc-fixed" className="text-xs font-semibold text-blu-ink">
                {tx('Monthly Overheads / Van / Rent (LKR)')}
              </label>
              <input
                id="calc-fixed"
                type="number"
                min={0}
                value={fixedCosts}
                onChange={(e) => setFixedCosts(Math.max(0, Number(e.target.value) || 0))}
                className="blu-input mt-1 tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="calc-unit-margin" className="text-xs font-semibold text-blu-ink">
                {tx('Average Profit per Job (LKR)')}
              </label>
              <input
                id="calc-unit-margin"
                type="number"
                min={0}
                value={unitMargin}
                onChange={(e) => setUnitMargin(Math.max(0, Number(e.target.value) || 0))}
                className="blu-input mt-1 tabular-nums"
              />
            </div>
            <div className="rounded-2xl bg-blu-charcoal p-4 text-white">
              <div className="text-xs text-blu-darkSecondary">{tx('Jobs needed per month')}</div>
              {breakEvenUnits === null ? (
                <div className="mt-1 text-base font-bold text-rose-300">
                  {tx('Profit per job must be above LKR 0')}
                </div>
              ) : (
                <div className="mt-1 text-3xl font-extrabold text-blu-sky tabular-nums">
                  {tx('{0} jobs', [breakEvenUnits.toLocaleString()])}
                </div>
              )}
            </div>
          </div>

          {/* Job Cost Estimator */}
          <div className="blu-card p-6 space-y-3">
            <h2 className="font-display text-lg font-extrabold text-blu-ink">
              {tx('Service Job Quote')}
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="calc-workers" className="text-xs font-semibold text-blu-ink">
                  {tx('Workers')}
                </label>
                <input
                  id="calc-workers"
                  type="number"
                  min={0}
                  value={workers}
                  onChange={(e) => setWorkers(Math.max(0, Number(e.target.value) || 0))}
                  className="blu-input mt-1 tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="calc-hours" className="text-xs font-semibold text-blu-ink">
                  {tx('Hours')}
                </label>
                <input
                  id="calc-hours"
                  type="number"
                  min={0}
                  value={hours}
                  onChange={(e) => setHours(Math.max(0, Number(e.target.value) || 0))}
                  className="blu-input mt-1 tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="calc-rate" className="text-xs font-semibold text-blu-ink">
                  {tx('Rate / hr (LKR)')}
                </label>
                <input
                  id="calc-rate"
                  type="number"
                  min={0}
                  value={hourlyRate}
                  onChange={(e) => setHourlyRate(Math.max(0, Number(e.target.value) || 0))}
                  className="blu-input mt-1 tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="calc-mat" className="text-xs font-semibold text-blu-ink">
                  {tx('Materials (LKR)')}
                </label>
                <input
                  id="calc-mat"
                  type="number"
                  min={0}
                  value={materials}
                  onChange={(e) => setMaterials(Math.max(0, Number(e.target.value) || 0))}
                  className="blu-input mt-1 tabular-nums"
                />
              </div>
            </div>
            <div>
              <label htmlFor="calc-markup" className="text-xs font-semibold text-blu-ink">
                {tx('Profit Markup: {0}%', [markupPct])}
              </label>
              <input
                id="calc-markup"
                type="range"
                min={0}
                max={100}
                value={markupPct}
                onChange={(e) => setMarkupPct(Number(e.target.value))}
                className="mt-1 w-full accent-blu-electric"
              />
            </div>
            <div className="rounded-2xl bg-blu-charcoal p-4 text-white space-y-1 text-sm">
              <div className="flex justify-between text-xs text-blu-darkSecondary">
                <span>{tx('Labour + Materials')}</span>
                <span className="tabular-nums">{tx('LKR {0}', [jobSubtotal.toLocaleString()])}</span>
              </div>
              <div className="flex justify-between text-lg font-extrabold text-blu-sky">
                <span>{tx('Suggested Quote')}</span>
                <span className="tabular-nums">{tx('LKR {0}', [Math.round(jobQuote).toLocaleString()])}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </ToolShell>
  );
}
