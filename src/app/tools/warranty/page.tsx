'use client';

import { useEffect, useMemo, useState } from 'react';
import { useT } from '@/lib/i18n';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import {
  FileDown,
  MessageCircle,
  Plus,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { ToolShell } from '@/components/tools/ToolShell';
import { CloudSaveButton } from '@/components/tools/CloudSaveButton';
import { SignaturePad } from '@/components/tools/SignaturePad';
import type { ProfessionalProfileDetail } from '@/types/pro';

interface PartItem {
  id: string;
  name: string;
  cost: number;
}

const WARRANTY_OPTIONS = [
  { days: 30, label: '30 Days' },
  { days: 90, label: '90 Days (3 Months)' },
  { days: 180, label: '6 Months' },
  { days: 365, label: '1 Year' },
  { days: 730, label: '2 Years' },
];

function cleanAscii(s: string): string {
  return s.replace(/[^\x20-\x7E\xA0-\xFF]/g, ' ').replace(/\s+/g, ' ').trim();
}

function wrapText(text: string, maxChars: number): string[] {
  const words = cleanAscii(text).split(' ').filter(Boolean);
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

function addDays(isoDate: string, days: number): string {
  const d = new Date(isoDate || Date.now());
  if (Number.isNaN(d.getTime())) return '';
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export default function WarrantyCertificatePage() {
  const tx = useT();
  const [certNo, setCertNo] = useState('BLU-WRT-0001');
  const [techName, setTechName] = useState('Kasun Perera · Colombo CoolCare');
  const [techPhone, setTechPhone] = useState('+94 77 123 4567');
  const [trade, setTrade] = useState('AC Servicing & Repair');
  const [customerName, setCustomerName] = useState('Dilshan Fernando');
  const [customerAddress, setCustomerAddress] = useState('42 Nawala Road, Colombo 05');
  const [completedDate, setCompletedDate] = useState('2026-01-01');
  const [warrantyDays, setWarrantyDays] = useState(90);
  const [laborFee, setLaborFee] = useState(6500);
  const [workSummary, setWorkSummary] = useState(
    'Full chemical wash of indoor evaporator coil and outdoor condenser unit, drain line flush, pressure check, and inverter capacitor replacement. Tested cooling output at 16°C vent temperature.'
  );
  const [terms, setTerms] = useState(
    'Covers workmanship and listed replacement parts under normal residential operation. Does not cover voltage surges, physical tampering, or third-party modifications.'
  );
  const [parts, setParts] = useState<PartItem[]>([
    { id: 'pt1', name: 'Inverter Dual Run Capacitor (45uF)', cost: 2800 },
    { id: 'pt2', name: 'R32 Refrigerant Top-Up (300g)', cost: 3500 },
  ]);

  const { authenticated } = useAuth();
  const [myProfile, setMyProfile] = useState<ProfessionalProfileDetail | null>(null);
  const [includeProfileBranding, setIncludeProfileBranding] = useState(false);

  const [techSig, setTechSig] = useState('');
  const [customerSig, setCustomerSig] = useState('');
  const [exporting, setExporting] = useState(false);
  const [matchId, setMatchId] = useState<number | null>(null);
  const [fromMatch, setFromMatch] = useState(false);

  useEffect(() => {
    const now = new Date();
    setCompletedDate(now.toISOString().slice(0, 10));
    setCertNo(`BLU-WRT-${now.getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`);

    // Opened from a Blu Match job: use its details and drop the sample technician, parts and prices.
    const q = new URLSearchParams(window.location.search);
    const client = q.get('client')?.trim().slice(0, 120) || '';
    const job = q.get('job')?.trim().slice(0, 120) || '';
    if (!client && !job) return;
    const ref = q.get('ref')?.trim().slice(0, 24);
    const days = Number(q.get('days'));
    setFromMatch(true);
    setMatchId(Number(q.get('match')) || null);
    setCustomerName(client);
    setCustomerAddress(q.get('district')?.trim().slice(0, 80) || '');
    setWorkSummary(ref ? `${job} (Blu Match ${ref})` : job);
    setWarrantyDays(WARRANTY_OPTIONS.some((w) => w.days === days) ? days : 90);
    setTrade(job);
    setTechName('');
    setTechPhone('');
    setLaborFee(0);
    setParts([]);
  }, []);

  useEffect(() => {
    if (!fromMatch || !myProfile) return;
    setIncludeProfileBranding(true);
    setTechName(myProfile.name);
    setTechPhone(myProfile.whatsapp_number || myProfile.phone || '');
    if (myProfile.primary_category?.name) setTrade(myProfile.primary_category.name);
  }, [fromMatch, myProfile]);

  useEffect(() => {
    if (!authenticated) return;
    apiFetch<{ has_profile?: boolean; profile?: ProfessionalProfileDetail | null }>('/api/v1/me/profile')
      .then((res) => {
        if (res.has_profile && res.profile) {
          setMyProfile(res.profile);
        }
      })
      .catch(() => {});
  }, [authenticated]);

  const expiryDate = useMemo(() => addDays(completedDate, warrantyDays), [completedDate, warrantyDays]);
  const partsTotal = useMemo(() => parts.reduce((sum, p) => sum + (Number(p.cost) || 0), 0), [parts]);
  const grandTotal = (Number(laborFee) || 0) + partsTotal;

  async function downloadWarrantyPdf() {
    setExporting(true);
    try {
      const pdfDoc = await PDFDocument.create();
      const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
      const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);

      const page = pdfDoc.addPage([595, 842]); // A4 Portrait
      const W = 595;
      const H = 842;
      const M = 46;
      let y = H - 52;

      const ink = rgb(25 / 255, 52 / 255, 95 / 255);
      const muted = rgb(74 / 255, 93 / 255, 122 / 255);
      const electric = rgb(50 / 255, 104 / 255, 198 / 255);
      const silver = rgb(212 / 255, 226 / 255, 247 / 255);
      const softBg = rgb(237 / 255, 243 / 255, 255 / 255);

      // Top Brand Accent
      page.drawRectangle({ x: 0, y: H - 6, width: W, height: 6, color: electric });

      // Header Row
      page.drawText('JOB COMPLETION & WARRANTY CERTIFICATE', {
        x: M,
        y,
        size: 9,
        font: fontBold,
        color: electric,
      });
      page.drawText(`REF: ${cleanAscii(certNo)}`, {
        x: W - M - 160,
        y,
        size: 9,
        font: fontBold,
        color: muted,
      });
      y -= 28;

      page.drawText(cleanAscii(techName), { x: M, y, size: 20, font: fontBold, color: ink });
      y -= 18;
      page.drawText(cleanAscii(`${trade}  |  ${techPhone}`), {
        x: M,
        y,
        size: 10.5,
        font: fontRegular,
        color: muted,
      });
      y -= 24;

      // Warranty Highlight Banner
      page.drawRectangle({
        x: M,
        y: y - 54,
        width: W - M * 2,
        height: 58,
        color: softBg,
        borderColor: silver,
        borderWidth: 1,
      });
      page.drawText('CUSTOMER', { x: M + 14, y: y - 14, size: 8, font: fontBold, color: muted });
      page.drawText(cleanAscii(customerName), { x: M + 14, y: y - 28, size: 11.5, font: fontBold, color: ink });
      page.drawText(cleanAscii(customerAddress).slice(0, 48), { x: M + 14, y: y - 43, size: 9, font: fontRegular, color: muted });

      page.drawText('WARRANTY VALID UNTIL', { x: W - M - 165, y: y - 14, size: 8, font: fontBold, color: electric });
      page.drawText(cleanAscii(expiryDate || 'N/A'), { x: W - M - 165, y: y - 30, size: 13, font: fontBold, color: ink });
      page.drawText(`Completed: ${cleanAscii(completedDate)} (${warrantyDays} days)`, {
        x: W - M - 165,
        y: y - 44,
        size: 8.5,
        font: fontRegular,
        color: muted,
      });
      y -= 78;

      // Work Completed Summary
      page.drawText('WORK PERFORMED', { x: M, y, size: 9, font: fontBold, color: muted });
      y -= 16;
      for (const line of wrapText(workSummary, 84)) {
        page.drawText(line, { x: M, y, size: 10, font: fontRegular, color: ink });
        y -= 14;
      }
      y -= 16;

      // Parts & Cost Ledger
      page.drawText('PARTS & SERVICE SUMMARY (LKR)', { x: M, y, size: 9, font: fontBold, color: muted });
      y -= 14;
      page.drawLine({ start: { x: M, y }, end: { x: W - M, y }, thickness: 1, color: silver });
      y -= 16;

      page.drawText('Service & Labor Fee', { x: M, y, size: 10, font: fontRegular, color: ink });
      page.drawText(`LKR ${Number(laborFee || 0).toLocaleString('en-LK')}`, {
        x: W - M - 110,
        y,
        size: 10,
        font: fontBold,
        color: ink,
      });
      y -= 18;

      let activePage = page;
      const ensureSpace = (minY: number) => {
        if (y < minY) {
          activePage = pdfDoc.addPage([W, H]);
          y = H - 56;
        }
      };

      for (const pt of parts) {
        ensureSpace(90);
        activePage.drawText(cleanAscii(pt.name).slice(0, 62), { x: M, y, size: 10, font: fontRegular, color: ink });
        activePage.drawText(`LKR ${Math.max(0, Number(pt.cost || 0)).toLocaleString('en-LK')}`, {
          x: W - M - 110,
          y,
          size: 10,
          font: fontRegular,
          color: ink,
        });
        y -= 18;
      }

      ensureSpace(120);
      activePage.drawLine({ start: { x: M, y: y + 6 }, end: { x: W - M, y: y + 6 }, thickness: 1, color: ink });
      y -= 12;
      activePage.drawText('TOTAL SETTLED', { x: M, y, size: 11, font: fontBold, color: ink });
      activePage.drawText(`LKR ${grandTotal.toLocaleString('en-LK')}`, {
        x: W - M - 110,
        y,
        size: 12,
        font: fontBold,
        color: electric,
      });
      y -= 28;

      // Warranty Terms
      ensureSpace(110);
      activePage.drawText('WARRANTY TERMS', { x: M, y, size: 9, font: fontBold, color: muted });
      y -= 15;
      for (const line of wrapText(terms, 88)) {
        ensureSpace(70);
        activePage.drawText(line, { x: M, y, size: 9, font: fontRegular, color: muted });
        y -= 13;
      }

      // Dual Signature Section — automatically starts a fresh page if content approaches bottom
      if (y < 210) {
        activePage = pdfDoc.addPage([W, H]);
      }
      const sigY = 128;
      const boxW = (W - M * 2 - 28) / 2;

      const embedSig = async (dataUrl: string, xPos: number) => {
        if (!dataUrl) return;
        const base64 = dataUrl.split(',')[1];
        if (!base64) return;
        const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
        const img = await pdfDoc.embedPng(bytes);
        const h = 52;
        const w = Math.min(boxW - 16, (h * img.width) / Math.max(1, img.height));
        activePage.drawImage(img, { x: xPos + 6, y: sigY + 12, width: w, height: h });
      };

      await embedSig(techSig, M);
      await embedSig(customerSig, M + boxW + 28);

      activePage.drawLine({ start: { x: M, y: sigY }, end: { x: M + boxW, y: sigY }, thickness: 0.8, color: muted });
      activePage.drawText('Technician Sign-Off', { x: M, y: sigY - 14, size: 8.5, font: fontBold, color: ink });
      activePage.drawText(cleanAscii(techName).slice(0, 36), { x: M, y: sigY - 26, size: 8, font: fontRegular, color: muted });

      const rightX = M + boxW + 28;
      activePage.drawLine({ start: { x: rightX, y: sigY }, end: { x: rightX + boxW, y: sigY }, thickness: 0.8, color: muted });
      activePage.drawText('Customer Approval & Receipt', { x: rightX, y: sigY - 14, size: 8.5, font: fontBold, color: ink });
      activePage.drawText(cleanAscii(customerName).slice(0, 36), { x: rightX, y: sigY - 26, size: 8, font: fontRegular, color: muted });

      if (includeProfileBranding && myProfile) {
        activePage.drawText(
          cleanAscii(`Blu Professional Profile: blu.lk/in/${myProfile.slug}`),
          { x: M, y: 34, size: 8.5, font: fontBold, color: electric }
        );
      }

      const bytes = await pdfDoc.save();
      const url = URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `${certNo.toLowerCase()}-warranty.pdf`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      if (matchId && authenticated) {
        // Only a record for My Matches. The certificate is already downloaded either way.
        apiFetch(`/api/v1/match/swipes/${matchId}/quote`, {
          method: 'PATCH',
          body: JSON.stringify({ warranty_issued: true }),
        }).catch(() => {});
      }
    } finally {
      setExporting(false);
    }
  }

  const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(
    `Job Completion & Warranty Certificate (${certNo})\nTechnician: ${techName} (${techPhone})\nCustomer: ${customerName}\nService: ${trade}\nCompleted: ${completedDate}\nWarranty Valid Until: ${expiryDate}\nTotal: LKR ${grandTotal.toLocaleString(
      'en-LK'
    )}${includeProfileBranding && myProfile ? `\nBlu Profile: https://blu.lk/in/${myProfile.slug}` : ''}`
  )}`;

  return (
    <ToolShell
      title={tx('Signed Job Completion & Warranty Certificate')}
      subtitle={tx('Collect customer and technician touch signatures and export a clean warranty certificate PDF ready for WhatsApp.')}
      actions={
        <>
          {myProfile && (
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-blu-borderStrong bg-white px-3 py-1.5 text-xs font-semibold text-blu-ink">
              <input
                type="checkbox"
                checked={includeProfileBranding}
                onChange={(e) => {
                  const checked = e.target.checked;
                  setIncludeProfileBranding(checked);
                  if (checked) {
                    setTechName(myProfile.name);
                    if (myProfile.whatsapp_number || myProfile.phone) {
                      setTechPhone(myProfile.whatsapp_number || myProfile.phone || '');
                    }
                    if (myProfile.primary_category?.name) {
                      setTrade(myProfile.primary_category.name);
                    }
                  }
                }}
                className="h-3.5 w-3.5 rounded accent-blu-electric"
              />
              {tx('Add my blu.lk/in/{0} link', [myProfile.slug])}
            </label>
          )}
          <CloudSaveButton
            kind="business"
            title={tx('Warranty: {0}', [certNo])}
            payload={{
              type: 'warranty_certificate',
              certNo,
              techName,
              techPhone,
              trade,
              customerName,
              customerAddress,
              completedDate,
              warrantyDays,
              expiryDate,
              laborFee,
              parts,
              workSummary,
              terms,
            }}
          />
          <a
            href={whatsappShareUrl}
            target="_blank"
            rel="noreferrer"
            className="blu-btn-outline !py-1.5 !px-3 !text-xs"
          >
            <MessageCircle className="h-3.5 w-3.5 text-emerald-600" />{' '}{tx('WhatsApp Summary')}
          </a>
          <button
            onClick={downloadWarrantyPdf}
            disabled={exporting}
            className="blu-btn-primary !py-1.5 !px-3.5 !text-xs"
          >
            <FileDown className="h-3.5 w-3.5" />
            {exporting ? tx('Generating PDF…') : tx('Download Warranty PDF')}
          </button>
        </>
      }
    >
      <div className="grid gap-6 lg:grid-cols-12">
        {/* LEFT EDITOR */}
        <div className="blu-card p-6 space-y-5 lg:col-span-6">
          <div className="grid gap-3.5 sm:grid-cols-2">
            <div>
              <label htmlFor="war-cert-no" className="text-xs font-semibold text-blu-ink">{tx('Certificate Reference')}</label>
              <input id="war-cert-no" value={certNo} onChange={(e) => setCertNo(e.target.value)} className="blu-input mt-1 !py-2 !text-xs font-mono" />
            </div>
            <div>
              <label htmlFor="war-trade" className="text-xs font-semibold text-blu-ink">{tx('Service Trade')}</label>
              <input id="war-trade" value={trade} onChange={(e) => setTrade(e.target.value)} className="blu-input mt-1 !py-2 !text-xs" />
            </div>
            <div>
              <label htmlFor="war-tech-name" className="text-xs font-semibold text-blu-ink">{tx('Technician / Company')}</label>
              <input id="war-tech-name" value={techName} onChange={(e) => setTechName(e.target.value)} className="blu-input mt-1 !py-2 !text-xs" />
            </div>
            <div>
              <label htmlFor="war-tech-phone" className="text-xs font-semibold text-blu-ink">{tx('Technician Phone')}</label>
              <input id="war-tech-phone" value={techPhone} onChange={(e) => setTechPhone(e.target.value)} className="blu-input mt-1 !py-2 !text-xs" />
            </div>
            <div>
              <label htmlFor="war-cust-name" className="text-xs font-semibold text-blu-ink">{tx('Customer Name')}</label>
              <input id="war-cust-name" value={customerName} onChange={(e) => setCustomerName(e.target.value)} className="blu-input mt-1 !py-2 !text-xs" />
            </div>
            <div>
              <label htmlFor="war-cust-addr" className="text-xs font-semibold text-blu-ink">{tx('Property Address')}</label>
              <input id="war-cust-addr" value={customerAddress} onChange={(e) => setCustomerAddress(e.target.value)} className="blu-input mt-1 !py-2 !text-xs" />
            </div>
            <div>
              <label htmlFor="war-date" className="text-xs font-semibold text-blu-ink">{tx('Completion Date')}</label>
              <input id="war-date" type="date" value={completedDate} onChange={(e) => setCompletedDate(e.target.value)} className="blu-input mt-1 !py-2 !text-xs" />
            </div>
            <div>
              <label htmlFor="war-period" className="text-xs font-semibold text-blu-ink">{tx('Warranty Period')}</label>
              <select
                id="war-period"
                value={warrantyDays}
                onChange={(e) => setWarrantyDays(Number(e.target.value))}
                className="blu-input mt-1 !py-2 !text-xs"
              >
                {WARRANTY_OPTIONS.map((w) => (
                  <option key={w.days} value={w.days}>
                    {tx(w.label)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="war-summary" className="text-xs font-semibold text-blu-ink">{tx('Work Performed Summary')}</label>
            <textarea id="war-summary" rows={3} value={workSummary} onChange={(e) => setWorkSummary(e.target.value)} className="blu-input mt-1 !text-xs" />
          </div>

          {/* Parts & Labor */}
          <div className="border-t border-blu-border pt-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-blu-inkMuted">
                {tx('Labor & Spare Parts (LKR)')}
              </span>
              <button
                type="button"
                onClick={() =>
                  setParts((prev) => [...prev, { id: `pt${Date.now()}`, name: 'Replacement Part', cost: 0 }])
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-blu-electric"
              >
                <Plus className="h-3.5 w-3.5" />{' '}{tx('Add Part')}
              </button>
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="war-labor" className="flex-1 text-xs font-semibold text-blu-ink">{tx('Service / Labor Charge')}</label>
              <input
                id="war-labor"
                type="number"
                min={0}
                value={laborFee}
                onChange={(e) => setLaborFee(Math.max(0, Number(e.target.value) || 0))}
                className="blu-input w-36 !py-1.5 !text-xs text-right tabular-nums"
              />
            </div>

            {parts.map((pt, idx) => (
              <div key={pt.id} className="flex items-center gap-2">
                <input
                  aria-label={tx('Spare part {0} description', [idx + 1])}
                  value={pt.name}
                  onChange={(e) =>
                    setParts((prev) =>
                      prev.map((x) => (x.id === pt.id ? { ...x, name: e.target.value } : x))
                    )
                  }
                  className="blu-input flex-1 !py-1.5 !text-xs"
                />
                <input
                  aria-label={tx('Spare part {0} cost in LKR', [idx + 1])}
                  type="number"
                  min={0}
                  value={pt.cost}
                  onChange={(e) =>
                    setParts((prev) =>
                      prev.map((x) =>
                        x.id === pt.id ? { ...x, cost: Math.max(0, Number(e.target.value) || 0) } : x
                      )
                    )
                  }
                  className="blu-input w-28 !py-1.5 !text-xs text-right tabular-nums"
                />
                <button
                  type="button"
                  aria-label={tx('Remove {0}', [pt.name || tx('part')])}
                  onClick={() => setParts((prev) => prev.filter((x) => x.id !== pt.id))}
                  className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div>
            <label htmlFor="war-terms" className="text-xs font-semibold text-blu-ink">{tx('Warranty Terms')}</label>
            <textarea id="war-terms" rows={2} value={terms} onChange={(e) => setTerms(e.target.value)} className="blu-input mt-1 !text-xs" />
          </div>

          {/* Dual Live Touch Signature Pads */}
          <div className="grid gap-4 border-t border-blu-border pt-4 sm:grid-cols-2">
            <SignaturePad label={tx('Technician Signature')} height={116} onChange={setTechSig} />
            <SignaturePad label={tx('Customer Sign-Off')} height={116} onChange={setCustomerSig} />
          </div>
        </div>

        {/* RIGHT LIVE CERTIFICATE PREVIEW */}
        <div className="blu-card overflow-hidden bg-white lg:col-span-6">
          <div className="h-1.5 w-full bg-blu-electric" />
          <div className="p-7 sm:p-9 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-blu-border pb-5">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-blu-electric">
                  <ShieldCheck className="h-3.5 w-3.5" />{' '}{tx('Job Completion & Warranty')}
                </div>
                <h2 className="mt-2 font-display text-2xl font-semibold text-blu-ink">{techName}</h2>
                <p className="text-xs text-blu-inkMuted">{trade} · {techPhone}</p>
              </div>
              <div className="text-right font-mono text-xs text-blu-inkMuted">{certNo}</div>
            </div>

            <div className="grid gap-4 rounded-2xl bg-blu-iceSubtle p-5 sm:grid-cols-2">
              <div>
                <div className="text-[10px] font-semibold uppercase tracking-wider text-blu-inkMuted">
                  {tx('Issued To')}
                </div>
                <div className="mt-1 font-display text-base font-semibold text-blu-ink">
                  {customerName}
                </div>
                <div className="text-xs text-blu-inkMuted">{customerAddress}</div>
              </div>
              <div className="sm:text-right">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-blu-electric">
                  {tx('Warranty Valid Until')}
                </div>
                <div className="mt-1 font-display text-lg font-bold text-blu-ink tabular-nums">
                  {expiryDate}
                </div>
                <div className="text-xs text-blu-inkMuted tabular-nums">
                  {tx('Completed {0} ({1} days)', [completedDate, warrantyDays])}
                </div>
              </div>
            </div>

            <div>
              <div className="text-[10px] font-semibold uppercase tracking-wider text-blu-inkMuted">
                {tx('Work Completed')}
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-blu-ink">{workSummary}</p>
            </div>

            <div className="border-t border-blu-border pt-4">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-blu-inkMuted">
                {tx('Itemized Settlement')}
              </div>
              <div className="mt-3 divide-y divide-blu-border text-sm">
                <div className="flex justify-between py-2">
                  <span>{tx('Service & Labor Charge')}</span>
                  <span className="font-semibold tabular-nums">
                    {tx('LKR {0}', [Number(laborFee || 0).toLocaleString('en-LK')])}
                  </span>
                </div>
                {parts.map((pt) => (
                  <div key={pt.id} className="flex justify-between py-2 text-blu-inkSecondary">
                    <span>{pt.name}</span>
                    <span className="tabular-nums">{tx('LKR {0}', [Number(pt.cost || 0).toLocaleString('en-LK')])}</span>
                  </div>
                ))}
                <div className="flex justify-between pt-3 text-base font-bold text-blu-ink tabular-nums">
                  <span>{tx('Total Settled')}</span>
                  <span className="text-blu-electric">{tx('LKR {0}', [grandTotal.toLocaleString('en-LK')])}</span>
                </div>
              </div>
            </div>

            <p className="rounded-xl bg-blu-iceSubtle p-3.5 text-[11px] leading-relaxed text-blu-inkMuted">
              <strong className="text-blu-ink">{tx('Terms:')}</strong> {terms}
            </p>

            {/* Dual Signatures Preview */}
            <div className="grid grid-cols-2 gap-6 pt-4">
              <div>
                <div className="flex h-16 items-end border-b border-blu-borderStrong pb-1">
                  {techSig ? (
                    <img src={techSig} alt={tx('Technician signature')} className="max-h-14 object-contain" />
                  ) : (
                    <span className="text-[11px] italic text-blu-inkMuted">{tx('Awaiting signature')}</span>
                  )}
                </div>
                <div className="mt-1.5 text-[11px] font-semibold text-blu-ink">{tx('Technician Sign-Off')}</div>
              </div>
              <div>
                <div className="flex h-16 items-end border-b border-blu-borderStrong pb-1">
                  {customerSig ? (
                    <img src={customerSig} alt={tx('Customer signature')} className="max-h-14 object-contain" />
                  ) : (
                    <span className="text-[11px] italic text-blu-inkMuted">{tx('Awaiting sign-off')}</span>
                  )}
                </div>
                <div className="mt-1.5 text-[11px] font-semibold text-blu-ink">{tx('Customer Sign-Off')}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ToolShell>
  );
}

