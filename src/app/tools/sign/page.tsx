'use client';

import { useEffect, useState } from 'react';
import { useT } from '@/lib/i18n';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import {
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  FileSignature,
  FileText,
  Loader2,
  PenTool,
  Type,
} from 'lucide-react';
import { ToolShell } from '@/components/tools/ToolShell';
import { SignaturePad } from '@/components/tools/SignaturePad';

type SigMode = 'draw' | 'type';

const INK_OPTIONS = [
  { id: '#19345F', label: 'Deep Navy' },
  { id: '#0B3B8C', label: 'Executive Navy' },
  { id: '#3268C6', label: 'BLU Royal' },
];

function renderTypedSignaturePng(text: string, inkColor: string): string {
  if (!text.trim() || typeof document === 'undefined') return '';
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 180;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = inkColor;
  ctx.font = 'italic 68px "Instrument Serif", Georgia, "Times New Roman", serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(text.trim(), 20, 92);
  return canvas.toDataURL('image/png');
}

function triggerPdfDownload(bytes: Uint8Array, filename: string) {
  const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export default function VisualPdfSignerPage() {
  const tx = useT();
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [sourceUrl, setSourceUrl] = useState('');
  const [pageCount, setPageCount] = useState(0);
  const [targetPage, setTargetPage] = useState(1);
  const [pageRatio, setPageRatio] = useState(595 / 842);

  // Signature creation state
  const [sigMode, setSigMode] = useState<SigMode>('draw');
  const [inkColor, setInkColor] = useState('#19345F');
  const [drawnSigUrl, setDrawnSigUrl] = useState('');
  const [typedName, setTypedName] = useState('Authorized Signatory');
  const [typedSigUrl, setTypedSigUrl] = useState('');

  // Optional signer caption & stamp
  const [signerCaption, setSignerCaption] = useState('');
  const [signDate, setSignDate] = useState('');
  const [stampText, setStampText] = useState('');

  // Placement coordinates (% from left & top of page)
  const [posX, setPosX] = useState(64);
  const [posY, setPosY] = useState(82);
  const [sigWidthPct, setSigWidthPct] = useState(26);

  // Signed output state
  const [signedBytes, setSignedBytes] = useState<Uint8Array | null>(null);
  const [signedUrl, setSignedUrl] = useState('');
  const [viewerTab, setViewerTab] = useState<'source' | 'signed'>('source');
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setSignDate((prev) => prev || new Date().toISOString().slice(0, 10));
  }, []);

  useEffect(() => {
    setTypedSigUrl(renderTypedSignaturePng(typedName, inkColor));
  }, [typedName, inkColor]);

  useEffect(() => {
    if (!pdfFile) {
      setSourceUrl('');
      setPageCount(0);
      return;
    }
    const url = URL.createObjectURL(pdfFile);
    setSourceUrl(url);
    setSignedBytes(null);
    setViewerTab('source');
    setStatusMsg('');
    setError('');

    pdfFile
      .arrayBuffer()
      .then((buf) => PDFDocument.load(buf, { ignoreEncryption: true }))
      .then((doc) => {
        const count = doc.getPageCount();
        setPageCount(count);
        setTargetPage(count);
        const first = doc.getPages()[0];
        if (first) {
          const { width, height } = first.getSize();
          if (width > 0 && height > 0) setPageRatio(width / height);
        }
      })
      .catch(() => {
        setError(tx('Could not inspect this PDF file.'));
      });

    return () => URL.revokeObjectURL(url);
  }, [pdfFile, tx]);

  useEffect(() => {
    if (!signedBytes) {
      setSignedUrl('');
      return;
    }
    const u = URL.createObjectURL(
      new Blob([new Uint8Array(signedBytes)], { type: 'application/pdf' })
    );
    setSignedUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [signedBytes]);

  const activeSigDataUrl = sigMode === 'draw' ? drawnSigUrl : typedSigUrl;

  function handlePlacementClick(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = Math.min(92, Math.max(8, ((e.clientX - rect.left) / rect.width) * 100));
    const yPct = Math.min(94, Math.max(8, ((e.clientY - rect.top) / rect.height) * 100));
    setPosX(Math.round(xPct));
    setPosY(Math.round(yPct));
  }

  async function applySignature(shouldDownload: boolean) {
    if (!pdfFile) {
      setError(tx('Upload a PDF document first.'));
      return;
    }
    if (!activeSigDataUrl) {
      setError(
        sigMode === 'draw'
          ? tx('Draw your signature on the pad before signing.')
          : tx('Enter your name to generate a typed signature.')
      );
      return;
    }

    setBusy(true);
    setError('');
    setStatusMsg('');

    try {
      const doc = await PDFDocument.load(await pdfFile.arrayBuffer(), { ignoreEncryption: true });
      const pages = doc.getPages();
      const pageIdx = Math.min(pages.length - 1, Math.max(0, targetPage - 1));
      const page = pages[pageIdx];
      const { width, height } = page.getSize();

      const base64 = activeSigDataUrl.split(',')[1];
      if (!base64) throw new Error(tx('Signature image is empty.'));
      const sigBytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
      const sigImg = await doc.embedPng(sigBytes);

      const drawW = (width * sigWidthPct) / 100;
      const drawH = (drawW * sigImg.height) / Math.max(1, sigImg.width);
      const centerX = (width * posX) / 100;
      const centerYFromTop = (height * posY) / 100;
      const x = Math.min(width - drawW - 10, Math.max(10, centerX - drawW / 2));
      const y = Math.min(height - drawH - 10, Math.max(26, height - centerYFromTop - drawH / 2));

      page.drawImage(sigImg, { x, y, width: drawW, height: drawH });

      const fontRegular = await doc.embedFont(StandardFonts.Helvetica);
      const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);

      // Subtle signature baseline + optional signer name & date
      page.drawLine({
        start: { x, y: y - 4 },
        end: { x: x + drawW, y: y - 4 },
        thickness: 0.7,
        color: rgb(0.6, 0.62, 0.67),
      });

      const metaParts = [signerCaption.trim(), signDate.trim()].filter(Boolean).join('  |  ');
      if (metaParts) {
        page.drawText(metaParts.replace(/[^\x20-\x7E]/g, ' ').slice(0, 60), {
          x,
          y: y - 16,
          size: 8.5,
          font: fontRegular,
          color: rgb(0.32, 0.35, 0.4),
        });
      }

      if (stampText.trim()) {
        const label = stampText.trim().toUpperCase().replace(/[^\x20-\x7E]/g, ' ').slice(0, 22);
        const boxW = Math.max(88, label.length * 7.2 + 18);
        page.drawRectangle({
          x: x + drawW - boxW,
          y: y + drawH + 6,
          width: boxW,
          height: 20,
          borderColor: rgb(50 / 255, 104 / 255, 198 / 255),
          borderWidth: 1.2,
        });
        page.drawText(label, {
          x: x + drawW - boxW + 9,
          y: y + drawH + 12,
          size: 8.5,
          font: fontBold,
          color: rgb(50 / 255, 104 / 255, 198 / 255),
        });
      }

      const outBytes = await doc.save();
      setSignedBytes(outBytes);
      setViewerTab('signed');
      setStatusMsg(tx('Signed page {0} of {1} cleanly in your browser.', [pageIdx + 1, pages.length]));

      if (shouldDownload) {
        const cleanName = pdfFile.name.replace(/\.pdf$/i, '');
        triggerPdfDownload(outBytes, `signed-${cleanName}.pdf`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : tx('Unable to sign this PDF.'));
    } finally {
      setBusy(false);
    }
  }

  const activePreviewUrl = viewerTab === 'signed' && signedUrl ? signedUrl : sourceUrl;

  return (
    <ToolShell
      title={tx('Blu Visual PDF Signer')}
      subtitle={tx('Upload any PDF, draw or type your signature, place it visually on the page, and download the signed PDF locally.')}
    >
      <div className="grid gap-6 lg:grid-cols-12">
        {/* LEFT RAIL: Upload, Signature Creation, Placement Controls */}
        <div className="space-y-5 lg:col-span-5">
          {/* 1. PDF Upload */}
          <div className="blu-card p-5">
            <label className="flex cursor-pointer items-center gap-4 rounded-xl border-2 border-dashed border-blu-electric/35 bg-blu-iceSubtle p-4 transition hover:border-blu-electric hover:bg-blu-electric/5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-blu-electric shadow-sm">
                <FileText className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold text-blu-ink">
                  {pdfFile ? pdfFile.name : tx('Choose a PDF to sign')}
                </div>
                <div className="text-xs text-blu-inkMuted">
                  {pdfFile
                    ? tx('{0} {1} · {2} KB', [pageCount, pageCount === 1 ? tx('page') : tx('pages'), (
                        pdfFile.size / 1024
                      ).toFixed(1)])
                    : tx('Private: files never leave your browser')}
                </div>
              </div>
              <input
                type="file"
                accept="application/pdf"
                className="hidden"
                onChange={(e) => setPdfFile(e.target.files?.[0] || null)}
              />
            </label>
          </div>

          {/* 2. Signature Creator */}
          <div className="blu-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="inline-flex rounded-full bg-blu-iceSubtle p-1 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setSigMode('draw')}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 transition ${
                    sigMode === 'draw' ? 'bg-blu-charcoal text-white' : 'text-blu-inkMuted'
                  }`}
                >
                  <PenTool className="h-3.5 w-3.5" />{' '}{tx('Draw')}
                </button>
                <button
                  type="button"
                  onClick={() => setSigMode('type')}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 transition ${
                    sigMode === 'type' ? 'bg-blu-charcoal text-white' : 'text-blu-inkMuted'
                  }`}
                >
                  <Type className="h-3.5 w-3.5" />{' '}{tx('Type')}
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                {INK_OPTIONS.map((ink) => (
                  <button
                    key={ink.id}
                    type="button"
                    onClick={() => setInkColor(ink.id)}
                    title={tx(ink.label)}
                    className={`h-6 w-6 rounded-full border-2 transition ${
                      inkColor === ink.id ? 'scale-110 border-blu-electric' : 'border-transparent'
                    }`}
                    style={{ backgroundColor: ink.id }}
                  />
                ))}
              </div>
            </div>

            {sigMode === 'draw' ? (
              <SignaturePad
                label={tx('Your Signature')}
                inkColor={inkColor}
                height={128}
                onChange={setDrawnSigUrl}
              />
            ) : (
              <div>
                <label className="text-xs font-semibold text-blu-ink">{tx('Type Full Name')}</label>
                <input
                  value={typedName}
                  onChange={(e) => setTypedName(e.target.value)}
                  className="blu-input mt-1.5"
                />
                {typedSigUrl && (
                  <div className="mt-3 flex h-20 items-center justify-center rounded-xl border border-blu-border bg-blu-iceSubtle/60 px-4">
                    <img src={typedSigUrl} alt={tx('Typed signature preview')} className="max-h-16 object-contain" />
                  </div>
                )}
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="sign-caption" className="text-xs font-semibold text-blu-ink">{tx('Signer Name / Title (Optional)')}</label>
                <input
                  id="sign-caption"
                  value={signerCaption}
                  onChange={(e) => setSignerCaption(e.target.value)}
                  placeholder={tx('e.g. Director, Blu')}
                  className="blu-input mt-1 !py-2 !text-xs"
                />
              </div>
              <div>
                <label htmlFor="sign-date" className="text-xs font-semibold text-blu-ink">{tx('Date')}</label>
                <input
                  id="sign-date"
                  type="date"
                  value={signDate}
                  onChange={(e) => setSignDate(e.target.value)}
                  className="blu-input mt-1 !py-2 !text-xs"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="sign-stamp" className="text-xs font-semibold text-blu-ink">{tx('Optional Stamp Label')}</label>
                <input
                  id="sign-stamp"
                  value={stampText}
                  onChange={(e) => setStampText(e.target.value)}
                  placeholder={tx('e.g. APPROVED, PAID, VERIFIED (leave blank for none)')}
                  className="blu-input mt-1 !py-2 !text-xs"
                />
              </div>
            </div>
          </div>

          {/* 3. Interactive Visual Placement Pad */}
          <div className="blu-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-blu-ink">
                {tx('Click Page Map to Place Signature')}
              </span>
              {pageCount > 0 && (
                <div className="flex items-center gap-1.5 text-xs">
                  <label htmlFor="sign-target-page" className="text-blu-inkMuted">{tx('Page')}</label>
                  <input
                    id="sign-target-page"
                    type="number"
                    min={1}
                    max={pageCount}
                    value={targetPage}
                    onChange={(e) =>
                      setTargetPage(Math.min(pageCount, Math.max(1, Number(e.target.value) || 1)))
                    }
                    className="w-14 rounded-lg border border-blu-borderStrong px-2 py-1 text-center font-semibold"
                  />
                  <span className="text-blu-inkMuted">/ {pageCount}</span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-5">
              {/* Clickable Proportional Page Box */}
              <div
                onClick={handlePlacementClick}
                style={{ aspectRatio: String(pageRatio) }}
                className="relative h-44 shrink-0 cursor-crosshair overflow-hidden rounded-lg border border-blu-borderStrong bg-blu-iceSubtle shadow-inner"
              >
                <div className="pointer-events-none absolute inset-x-3 top-4 space-y-1.5 opacity-30">
                  <div className="h-1.5 w-3/4 rounded bg-blu-charcoal" />
                  <div className="h-1 w-full rounded bg-blu-inkMuted" />
                  <div className="h-1 w-5/6 rounded bg-blu-inkMuted" />
                  <div className="h-1 w-full rounded bg-blu-inkMuted" />
                </div>
                <div
                  style={{
                    left: `${posX}%`,
                    top: `${posY}%`,
                    width: `${sigWidthPct}%`,
                  }}
                  className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded border border-blu-electric bg-blu-electric/15 px-1 py-0.5 text-center text-[8px] font-bold text-blu-electric"
                >
                  {tx('SIGN')}
                </div>
              </div>

              <div className="flex-1 space-y-2.5 text-xs">
                <div>
                  <div className="flex justify-between text-blu-inkMuted">
                    <label htmlFor="sign-pos-x">{tx('Horizontal (X)')}</label>
                    <span className="font-semibold text-blu-ink tabular-nums">{posX}%</span>
                  </div>
                  <input
                    id="sign-pos-x"
                    type="range"
                    aria-label={tx('Signature horizontal position X')}
                    min={10}
                    max={90}
                    value={posX}
                    onChange={(e) => setPosX(Number(e.target.value))}
                    className="w-full accent-blu-electric"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-blu-inkMuted">
                    <label htmlFor="sign-pos-y">{tx('Vertical (Y)')}</label>
                    <span className="font-semibold text-blu-ink tabular-nums">{posY}%</span>
                  </div>
                  <input
                    id="sign-pos-y"
                    type="range"
                    aria-label={tx('Signature vertical position Y')}
                    min={10}
                    max={92}
                    value={posY}
                    onChange={(e) => setPosY(Number(e.target.value))}
                    className="w-full accent-blu-electric"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-blu-inkMuted">
                    <label htmlFor="sign-width">{tx('Signature Width')}</label>
                    <span className="font-semibold text-blu-ink tabular-nums">{sigWidthPct}%</span>
                  </div>
                  <input
                    id="sign-width"
                    type="range"
                    aria-label={tx('Signature width percentage')}
                    min={14}
                    max={45}
                    value={sigWidthPct}
                    onChange={(e) => setSigWidthPct(Number(e.target.value))}
                    className="w-full accent-blu-electric"
                  />
                </div>
                <div className="flex flex-wrap gap-1 pt-1">
                  {(
                    [
                      ['Bottom Right', 72, 84],
                      ['Bottom Left', 24, 84],
                      ['Center', 50, 80],
                      ['Top Right', 72, 20],
                    ] as const
                  ).map(([label, px, py]) => (
                    <button
                      key={label}
                      type="button"
                      onClick={() => {
                        setPosX(px);
                        setPosY(py);
                      }}
                      className="rounded-lg border border-blu-border bg-white px-2 py-1 text-[10px] font-semibold text-blu-inkSecondary hover:border-blu-electric hover:text-blu-electric"
                    >
                      {tx(label)}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {statusMsg && (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-800">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                {statusMsg}
              </div>
            )}
            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700">
                {error}
              </div>
            )}

            <div className="grid gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => applySignature(false)}
                disabled={busy || !pdfFile}
                className="blu-btn-outline !py-3"
              >
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Eye className="h-4 w-4" />}
                {tx('Preview Signed')}
              </button>
              <button
                type="button"
                onClick={() => applySignature(true)}
                disabled={busy || !pdfFile}
                className="blu-btn-primary !py-3"
              >
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                {tx('Download Signed')}
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT RAIL: LIVE SIGNED PDF VISUALIZER */}
        <div className="blu-card flex flex-col overflow-hidden bg-white lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-blu-border bg-blu-iceSubtle px-5 py-3">
            <div className="flex items-center gap-2">
              <FileSignature className="h-4 w-4 text-blu-electric" />
              <span className="font-display text-sm font-semibold text-blu-ink">
                {tx('Signed Document Visualizer')}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {signedUrl && (
                <div className="inline-flex rounded-full bg-[#E8E8ED] p-0.5 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setViewerTab('source')}
                    className={`rounded-full px-3 py-1 transition ${
                      viewerTab === 'source' ? 'bg-white text-blu-ink shadow-sm' : 'text-blu-inkMuted'
                    }`}
                  >
                    {tx('Original')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewerTab('signed')}
                    className={`rounded-full px-3 py-1 transition ${
                      viewerTab === 'signed' ? 'bg-blu-electric text-white shadow-sm' : 'text-blu-inkMuted'
                    }`}
                  >
                    {tx('Signed PDF')}
                  </button>
                </div>
              )}

              {activePreviewUrl && (
                <a
                  href={activePreviewUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-blu-borderStrong bg-white px-3 py-1 text-xs font-semibold text-blu-ink"
                >
                  {tx('Open')}{' '}<ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          </div>

          <div className="flex-1 bg-blu-iceSubtle/50 p-5">
            {activePreviewUrl ? (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-blu-border bg-blu-ice px-3.5 py-2 text-xs text-blu-ink sm:hidden">
                  <span>{tx('On mobile phones, tap Open or Download to view the PDF cleanly.')}</span>
                  <a
                    href={activePreviewUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="font-bold text-blu-electric underline"
                  >
                    {tx('Open PDF')}
                  </a>
                </div>
                <div className="overflow-hidden rounded-xl border border-blu-border bg-white shadow-sm">
                  <iframe
                    title={tx('PDF Signer Live Visualizer')}
                    src={activePreviewUrl}
                    className="h-[460px] w-full sm:h-[640px]"
                  />
                </div>
              </div>
            ) : (
              <div className="flex h-[560px] flex-col items-center justify-center rounded-xl border border-dashed border-blu-borderStrong bg-white p-8 text-center">
                <FileSignature className="h-11 w-11 text-blu-inkMuted" />
                <p className="mt-4 font-display text-base font-semibold text-blu-ink">
                  {tx('Upload any PDF to sign & preview live')}
                </p>
                <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-blu-inkMuted">
                  {tx('Ideal for Sri Lankan tenancy agreements, service quotations, completion forms, and contracts. Processed 100% locally in your browser.')}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </ToolShell>
  );
}

