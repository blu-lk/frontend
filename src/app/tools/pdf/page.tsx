'use client';

import { useEffect, useMemo, useState } from 'react';
import { useT } from '@/lib/i18n';
import { PDFDocument, StandardFonts, degrees, rgb } from 'pdf-lib';
import {
  ArrowDown,
  ArrowUp,
  Download,
  ExternalLink,
  Eye,
  FilePlus2,
  FileText,
  ImagePlus,
  Layers,
  Loader2,
  RotateCw,
  Scissors,
  Stamp,
  Trash2,
} from 'lucide-react';
import { ToolShell } from '@/components/tools/ToolShell';

type PdfMode = 'merge' | 'split' | 'rotate' | 'watermark' | 'images';

interface PageMeta {
  fileIndex: number;
  fileName: string;
  pageNumber: number;
  width: number;
  height: number;
  rotation: number;
}

function triggerDownload(bytes: Uint8Array, filename: string) {
  const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function parsePageSpec(spec: string, total: number): number[] {
  const result: number[] = [];
  for (const part of spec.split(',').map((s) => s.trim()).filter(Boolean)) {
    if (part.includes('-')) {
      const [a, b] = part.split('-').map((n) => parseInt(n.trim(), 10));
      if (!Number.isNaN(a) && !Number.isNaN(b)) {
        for (let i = Math.max(1, a); i <= Math.min(total, b); i++) result.push(i - 1);
      }
    } else {
      const p = parseInt(part, 10);
      if (!Number.isNaN(p) && p >= 1 && p <= total) result.push(p - 1);
    }
  }
  return result;
}

async function normalizeImageToJpegOrPng(file: File): Promise<{ kind: 'png' | 'jpg'; bytes: ArrayBuffer }> {
  if (file.type === 'image/png') {
    return { kind: 'png', bytes: await file.arrayBuffer() };
  }
  if (file.type === 'image/jpeg' || file.type === 'image/jpg') {
    return { kind: 'jpg', bytes: await file.arrayBuffer() };
  }
  // Convert WebP / GIF / BMP / other browser-decodable photos to clean JPEG via Canvas
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error(`Unsupported image format: ${file.name}`));
      img.src = url;
    });
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth || 1;
    canvas.height = img.naturalHeight || 1;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0);
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/jpeg', 0.92)
    );
    if (!blob) throw new Error('Image conversion failed');
    return { kind: 'jpg', bytes: await blob.arrayBuffer() };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export default function PdfStudioPage() {
  const tx = useT();
  const [mode, setMode] = useState<PdfMode>('merge');
  const [files, setFiles] = useState<File[]>([]);
  const [pageRange, setPageRange] = useState('1-2');
  const [angle, setAngle] = useState(90);
  const [watermarkText, setWatermarkText] = useState('BLU CONFIDENTIAL');
  const [addPageNumbers, setAddPageNumbers] = useState(true);
  const [fitImagesA4, setFitImagesA4] = useState(true);
  const [busy, setBusy] = useState(false);
  const [info, setInfo] = useState('');
  const [error, setError] = useState('');

  // Live PDF Visualizer State
  const [selectedFileIdx, setSelectedFileIdx] = useState(0);
  const [sourcePreviewUrl, setSourcePreviewUrl] = useState('');
  const [imageThumbs, setImageThumbs] = useState<string[]>([]);
  const [pageMap, setPageMap] = useState<PageMeta[]>([]);
  const [outputBytes, setOutputBytes] = useState<Uint8Array | null>(null);
  const [outputFilename, setOutputFilename] = useState('blu-output.pdf');
  const [outputPreviewUrl, setOutputPreviewUrl] = useState('');
  const [viewerTab, setViewerTab] = useState<'source' | 'output'>('source');

  // Inspect selected files in RAM to power the Visual Page Map & Live Visualizer
  useEffect(() => {
    let active = true;
    const urlsToRevoke: string[] = [];

    async function inspectFiles() {
      if (files.length === 0) {
        setPageMap([]);
        setSourcePreviewUrl('');
        setImageThumbs([]);
        return;
      }

      if (mode === 'images') {
        const thumbs = files.map((f) => {
          const u = URL.createObjectURL(f);
          urlsToRevoke.push(u);
          return u;
        });
        if (active) {
          setImageThumbs(thumbs);
          setSourcePreviewUrl('');
          setPageMap(
            files.map((f, idx) => ({
              fileIndex: idx,
              fileName: f.name,
              pageNumber: idx + 1,
              width: 595,
              height: 842,
              rotation: 0,
            }))
          );
        }
        return;
      }

      // Create blob URL for active source PDF visualizer
      const clampedIdx = Math.min(selectedFileIdx, files.length - 1);
      const srcUrl = URL.createObjectURL(files[clampedIdx]);
      urlsToRevoke.push(srcUrl);
      if (active) {
        setSourcePreviewUrl(srcUrl);
        setImageThumbs([]);
      }

      // Parse every PDF's page structure cleanly with pdf-lib
      const collected: PageMeta[] = [];
      for (let i = 0; i < files.length; i++) {
        try {
          const doc = await PDFDocument.load(await files[i].arrayBuffer(), {
            ignoreEncryption: true,
          });
          doc.getPages().forEach((pg, pIdx) => {
            const { width, height } = pg.getSize();
            collected.push({
              fileIndex: i,
              fileName: files[i].name,
              pageNumber: pIdx + 1,
              width: Math.round(width),
              height: Math.round(height),
              rotation: pg.getRotation().angle,
            });
          });
        } catch {
          // ignore unreadable PDFs during inspection
        }
      }
      if (active) setPageMap(collected);
    }

    inspectFiles();
    return () => {
      active = false;
      urlsToRevoke.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [files, selectedFileIdx, mode]);

  // Manage output PDF blob URL
  useEffect(() => {
    if (!outputBytes) {
      setOutputPreviewUrl('');
      return;
    }
    const url = URL.createObjectURL(
      new Blob([new Uint8Array(outputBytes)], { type: 'application/pdf' })
    );
    setOutputPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [outputBytes]);

  const highlightedSplitPages = useMemo(() => {
    if (mode !== 'split' || pageMap.length === 0) return new Set<number>();
    return new Set(parsePageSpec(pageRange, pageMap.length));
  }, [mode, pageRange, pageMap.length]);

  function onFilesSelected(list: FileList | null) {
    if (!list) return;
    setError('');
    setInfo('');
    setOutputBytes(null);
    setViewerTab('source');
    const next = Array.from(list);
    if (mode === 'merge' || mode === 'images') {
      setFiles((prev) => [...prev, ...next]);
    } else {
      setSelectedFileIdx(0);
      setFiles(next.slice(0, 1));
    }
  }

  function moveFile(idx: number, dir: -1 | 1) {
    setFiles((prev) => {
      const copy = [...prev];
      const target = idx + dir;
      if (target < 0 || target >= copy.length) return prev;
      [copy[idx], copy[target]] = [copy[target], copy[idx]];
      return copy;
    });
  }

  async function runAction(shouldDownload: boolean) {
    if (files.length === 0) {
      setError(tx('Add at least one file to begin.'));
      return;
    }
    setBusy(true);
    setError('');
    setInfo('');

    try {
      let bytes: Uint8Array;
      let filename = 'blu-output.pdf';
      let summary = '';

      if (mode === 'merge') {
        const merged = await PDFDocument.create();
        for (const file of files) {
          const doc = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
          const copied = await merged.copyPages(doc, doc.getPageIndices());
          copied.forEach((p) => merged.addPage(p));
        }
        bytes = await merged.save();
        filename = 'blu-merged.pdf';
        summary = `Merged ${files.length} PDFs (${merged.getPageCount()} pages total).`;
      } else if (mode === 'split') {
        const src = await PDFDocument.load(await files[0].arrayBuffer(), { ignoreEncryption: true });
        const indices = parsePageSpec(pageRange, src.getPageCount());
        if (indices.length === 0) {
          throw new Error(tx('Enter valid page numbers between 1 and {0}.', [src.getPageCount()]));
        }
        const outDoc = await PDFDocument.create();
        const copied = await outDoc.copyPages(src, indices);
        copied.forEach((p) => outDoc.addPage(p));
        bytes = await outDoc.save();
        filename = 'blu-extracted.pdf';
        summary = `Extracted ${indices.length} page(s) from ${src.getPageCount()} total.`;
      } else if (mode === 'rotate') {
        const doc = await PDFDocument.load(await files[0].arrayBuffer(), { ignoreEncryption: true });
        doc.getPages().forEach((page) => {
          page.setRotation(degrees((page.getRotation().angle + angle) % 360));
        });
        bytes = await doc.save();
        filename = 'blu-rotated.pdf';
        summary = `Rotated all ${doc.getPageCount()} pages by ${angle}°.`;
      } else if (mode === 'watermark') {
        const doc = await PDFDocument.load(await files[0].arrayBuffer(), { ignoreEncryption: true });
        const font = await doc.embedFont(StandardFonts.HelveticaBold);
        const safeWatermark = watermarkText.trim().replace(/[^\x20-\x7E\xA0-\xFF]/g, '');
        if (watermarkText.trim() && !safeWatermark) {
          throw new Error(tx('Watermark text currently supports English / Latin characters (WinAnsi PDF font).'));
        }
        const pages = doc.getPages();
        pages.forEach((page, i) => {
          const { width, height } = page.getSize();
          if (safeWatermark) {
            page.drawText(safeWatermark, {
              x: width * 0.16,
              y: height * 0.48,
              size: 42,
              font,
              color: rgb(50 / 255, 104 / 255, 198 / 255),
              opacity: 0.2,
              rotate: degrees(32),
            });
          }
          if (addPageNumbers) {
            page.drawText(`${i + 1} / ${pages.length}`, {
              x: width - 72,
              y: 22,
              size: 10,
              font,
              color: rgb(0.32, 0.36, 0.43),
            });
          }
        });
        bytes = await doc.save();
        filename = 'blu-stamped.pdf';
        summary = `Stamped ${pages.length} page(s) ready in visualizer.`;
      } else {
        const doc = await PDFDocument.create();
        for (const file of files) {
          const normalized = await normalizeImageToJpegOrPng(file);
          const img =
            normalized.kind === 'png'
              ? await doc.embedPng(normalized.bytes)
              : await doc.embedJpg(normalized.bytes);
          if (fitImagesA4) {
            const landscape = img.width > img.height;
            const pageW = landscape ? 842 : 595;
            const pageH = landscape ? 595 : 842;
            const margin = 28;
            const maxW = pageW - margin * 2;
            const maxH = pageH - margin * 2;
            const scale = Math.min(maxW / Math.max(1, img.width), maxH / Math.max(1, img.height));
            const drawW = img.width * scale;
            const drawH = img.height * scale;
            const page = doc.addPage([pageW, pageH]);
            page.drawImage(img, {
              x: (pageW - drawW) / 2,
              y: (pageH - drawH) / 2,
              width: drawW,
              height: drawH,
            });
          } else {
            const page = doc.addPage([img.width, img.height]);
            page.drawImage(img, { x: 0, y: 0, width: img.width, height: img.height });
          }
        }
        bytes = await doc.save();
        filename = 'blu-images.pdf';
        summary = `Converted ${files.length} image(s) into a PDF.`;
      }

      setOutputBytes(bytes);
      setOutputFilename(filename);
      setViewerTab('output');
      setInfo(summary);

      if (shouldDownload) {
        triggerDownload(bytes, filename);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : tx('PDF processing failed.'));
    } finally {
      setBusy(false);
    }
  }

  const tabs: { id: PdfMode; label: string; icon: typeof FileText }[] = [
    { id: 'merge', label: tx('Merge PDFs'), icon: FilePlus2 },
    { id: 'split', label: tx('Split / Extract'), icon: Scissors },
    { id: 'rotate', label: tx('Rotate Pages'), icon: RotateCw },
    { id: 'watermark', label: tx('Watermark & Numbers'), icon: Stamp },
    { id: 'images', label: tx('Images to PDF'), icon: ImagePlus },
  ];

  const activeIframeUrl = viewerTab === 'output' && outputPreviewUrl ? outputPreviewUrl : sourcePreviewUrl;

  return (
    <ToolShell
      title={tx('Blu PDF Studio')}
      subtitle={tx('Inspect pages in the live PDF Visualizer, then merge, split, rotate, watermark, or convert images privately in your browser.')}
    >
      {/* Mode selector */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => {
              setMode(t.id);
              setFiles([]);
              setOutputBytes(null);
              setViewerTab('source');
              setSelectedFileIdx(0);
              setInfo('');
              setError('');
            }}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition ${
              mode === t.id
                ? 'bg-blu-charcoal text-white'
                : 'border border-blu-borderStrong bg-white text-blu-ink hover:border-blu-ink'
            }`}
          >
            <t.icon className={`h-3.5 w-3.5 ${mode === t.id ? 'text-blu-sky' : 'text-blu-electric'}`} />
            {tx(t.label)}
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* LEFT COLUMN (5 cols): Upload Queue + Settings + Actions */}
        <div className="space-y-6 lg:col-span-5">
          <div className="blu-card p-6">
            <label
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (e.dataTransfer.files?.length) onFilesSelected(e.dataTransfer.files);
              }}
              className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-blu-electric/35 bg-blu-iceSubtle p-8 text-center transition hover:border-blu-electric hover:bg-blu-electric/5"
            >
              <FileText className="h-9 w-9 text-blu-electric" />
              <span className="mt-3 text-sm font-semibold text-blu-ink">
                {mode === 'images'
                  ? tx('Drop PNG, JPEG, or WebP photos, or click to select')
                  : mode === 'merge'
                  ? tx('Drop multiple PDF files, or click to add')
                  : tx('Drop a PDF file here, or click to select')}
              </span>
              <span className="mt-1 text-xs text-blu-inkMuted">
                {tx('100% browser-local RAM processing')}
              </span>
              <input
                type="file"
                className="hidden"
                multiple={mode === 'merge' || mode === 'images'}
                accept={mode === 'images' ? 'image/*' : 'application/pdf'}
                onChange={(e) => onFilesSelected(e.target.files)}
              />
            </label>

            {files.length > 0 && (
              <div className="mt-5 space-y-2">
                <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-blu-inkMuted">
                  <span>{tx('Files ({0})', [files.length])}</span>
                  <button
                    onClick={() => {
                      setFiles([]);
                      setOutputBytes(null);
                    }}
                    className="text-rose-600 hover:underline"
                  >
                    {tx('Clear all')}
                  </button>
                </div>
                {files.map((f, idx) => {
                  const isPreviewing = viewerTab === 'source' && selectedFileIdx === idx;
                  return (
                    <div
                      key={`${f.name}-${idx}`}
                      className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 transition ${
                        isPreviewing
                          ? 'border-blu-electric bg-blu-electric/5'
                          : 'border-blu-border bg-blu-iceSubtle/60'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedFileIdx(idx);
                          setViewerTab('source');
                        }}
                        className="min-w-0 flex-1 text-left"
                      >
                        <div className="truncate text-xs font-semibold text-blu-ink">{f.name}</div>
                        <div className="text-[11px] text-blu-inkMuted">
                          {tx('{0} KB · click to visualize', [(f.size / 1024).toFixed(1)])}
                        </div>
                      </button>
                      <div className="flex items-center gap-1 shrink-0">
                        {(mode === 'merge' || mode === 'images') && (
                          <>
                            <button
                              type="button"
                              onClick={() => moveFile(idx, -1)}
                              className="rounded-lg p-1 text-blu-inkMuted hover:bg-white hover:text-blu-ink"
                              aria-label={tx('Move up')}
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveFile(idx, 1)}
                              className="rounded-lg p-1 text-blu-inkMuted hover:bg-white hover:text-blu-ink"
                              aria-label={tx('Move down')}
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setFiles((p) => {
                              const next = p.filter((_, i) => i !== idx);
                              setSelectedFileIdx((cur) => Math.max(0, Math.min(cur, next.length - 1)));
                              return next;
                            });
                          }}
                          className="rounded-lg p-1 text-rose-500 hover:bg-rose-50"
                          aria-label={tx('Remove')}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Options & Export */}
          <div className="blu-card p-6 space-y-4">
            <h2 className="font-display text-base font-semibold text-blu-ink">
              {tx('Processing Options')}
            </h2>

            {mode === 'split' && (
              <div>
                <label className="text-xs font-semibold text-blu-ink">
                  {tx('Page Range (e.g. 1-3, 5)')}
                </label>
                <input
                  value={pageRange}
                  onChange={(e) => setPageRange(e.target.value)}
                  className="blu-input mt-1.5"
                />
              </div>
            )}

            {mode === 'rotate' && (
              <div>
                <label className="text-xs font-semibold text-blu-ink">{tx('Rotation Angle')}</label>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {[90, 180, 270].map((deg) => (
                    <button
                      key={deg}
                      type="button"
                      onClick={() => setAngle(deg)}
                      className={`rounded-xl py-2.5 text-sm font-semibold ${
                        angle === deg
                          ? 'bg-blu-electric text-white'
                          : 'border border-blu-borderStrong bg-white text-blu-ink'
                      }`}
                    >
                      {deg}°
                    </button>
                  ))}
                </div>
              </div>
            )}

            {mode === 'watermark' && (
              <>
                <div>
                  <label className="text-xs font-semibold text-blu-ink">{tx('Watermark Text')}</label>
                  <input
                    value={watermarkText}
                    onChange={(e) => setWatermarkText(e.target.value)}
                    className="blu-input mt-1.5"
                  />
                </div>
                <label className="flex items-center gap-2 text-sm text-blu-ink">
                  <input
                    type="checkbox"
                    checked={addPageNumbers}
                    onChange={(e) => setAddPageNumbers(e.target.checked)}
                    className="h-4 w-4 rounded accent-blu-electric"
                  />
                  {tx('Stamp page numbers (bottom right)')}
                </label>
              </>
            )}

            {mode === 'merge' && (
              <p className="text-xs leading-relaxed text-blu-inkMuted">
                {tx('Upload 2 or more PDF files, reorder them above, preview the combined document live in the visualizer, then download.')}
              </p>
            )}

            {mode === 'images' && (
              <div className="space-y-2.5">
                <p className="text-xs leading-relaxed text-blu-inkMuted">
                  {tx('Supports JPG, PNG, and WebP site photos. Auto-orients each page neatly for WhatsApp & printing.')}
                </p>
                <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-blu-ink">
                  <input
                    type="checkbox"
                    checked={fitImagesA4}
                    onChange={(e) => setFitImagesA4(e.target.checked)}
                    className="h-4 w-4 rounded accent-blu-electric"
                  />
                  {tx('Fit every photo cleanly onto standard A4 pages')}
                </label>
              </div>
            )}

            {info && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-800">
                {info}
              </div>
            )}
            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700">
                {error}
              </div>
            )}

            <div className="grid gap-2.5 pt-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => runAction(false)}
                disabled={busy || files.length === 0}
                className="blu-btn-outline !py-3"
              >
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Eye className="h-4 w-4" />}
                {tx('Preview Output')}
              </button>
              <button
                type="button"
                onClick={() => runAction(true)}
                disabled={busy || files.length === 0}
                className="blu-btn-primary !py-3"
              >
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                {tx('Download PDF')}
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN (7 cols): LIVE INTERACTIVE PDF VISUALIZER + VISUAL PAGE MAP */}
        <div className="blu-card flex flex-col overflow-hidden bg-white lg:col-span-7">
          {/* Visualizer Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-blu-border bg-blu-iceSubtle px-5 py-3">
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-blu-electric" />
              <span className="font-display text-sm font-semibold text-blu-ink">
                {tx('Live PDF Visualizer')}
              </span>
              {pageMap.length > 0 && (
                <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-blu-inkMuted tabular-nums">
                  {pageMap.length} {pageMap.length === 1 ? 'page' : 'pages'}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {outputPreviewUrl && (
                <div className="inline-flex rounded-full bg-[#E8E8ED] p-0.5 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setViewerTab('source')}
                    className={`rounded-full px-3 py-1 transition ${
                      viewerTab === 'source' ? 'bg-white text-blu-ink shadow-sm' : 'text-blu-inkMuted'
                    }`}
                  >
                    {tx('Source')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewerTab('output')}
                    className={`rounded-full px-3 py-1 transition ${
                      viewerTab === 'output' ? 'bg-blu-electric text-white shadow-sm' : 'text-blu-inkMuted'
                    }`}
                  >
                    {tx('Output Ready')}
                  </button>
                </div>
              )}

              {activeIframeUrl && (
                <a
                  href={activeIframeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-blu-borderStrong bg-white px-3 py-1 text-xs font-semibold text-blu-ink hover:border-blu-ink"
                >
                  {tx('Open')}{' '}<ExternalLink className="h-3 w-3" />
                </a>
              )}

              {outputBytes && (
                <button
                  type="button"
                  onClick={() => triggerDownload(outputBytes, outputFilename)}
                  className="inline-flex items-center gap-1 rounded-full bg-blu-charcoal px-3 py-1 text-xs font-semibold text-white hover:bg-black"
                >
                  <Download className="h-3 w-3" />{' '}{tx('Save')}
                </button>
              )}
            </div>
          </div>

          {/* Interactive Visualizer Canvas */}
          <div className="flex-1 bg-blu-iceSubtle/50 p-5">
            {activeIframeUrl ? (
              <div className="overflow-hidden rounded-xl border border-blu-border bg-white shadow-sm">
                <iframe
                  title={tx('PDF Live Visualizer')}
                  src={activeIframeUrl}
                  className="h-[520px] w-full"
                />
              </div>
            ) : mode === 'images' && imageThumbs.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2">
                {imageThumbs.map((src, i) => (
                  <div
                    key={src}
                    className="overflow-hidden rounded-xl border border-blu-border bg-white p-2.5"
                  >
                    <div className="aspect-[4/3] overflow-hidden rounded-lg bg-blu-iceSubtle">
                      <img src={src} alt={tx('Page {0}', [i + 1])} className="h-full w-full object-contain" />
                    </div>
                    <div className="mt-2 flex items-center justify-between text-xs text-blu-inkMuted">
                      <span className="truncate font-semibold text-blu-ink">
                        {tx('Page {0} · {1}', [i + 1, files[i]?.name])}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex h-[420px] flex-col items-center justify-center rounded-xl border border-dashed border-blu-borderStrong bg-white p-8 text-center">
                <Eye className="h-10 w-10 text-blu-inkMuted" />
                <p className="mt-3 font-display text-base font-semibold text-blu-ink">
                  {tx('Drop a PDF to launch the live visualizer')}
                </p>
                <p className="mt-1 max-w-sm text-xs leading-relaxed text-blu-inkMuted">
                  {tx('Inspect exact page count, page dimensions, split ranges, watermarks, and preview your processed PDF live before downloading.')}
                </p>
              </div>
            )}

            {/* Visual Page Map Strip */}
            {pageMap.length > 0 && mode !== 'images' && (
              <div className="mt-5 border-t border-blu-border pt-4">
                <div className="mb-3 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-blu-inkMuted">
                  <span>{tx('Visual Page Map')}</span>
                  <span>
                    {mode === 'split'
                      ? tx('{0} selected for extract', [highlightedSplitPages.size])
                      : mode === 'rotate'
                      ? tx('Previewing +{0}° rotation', [angle])
                      : mode === 'watermark'
                      ? tx('Watermark: "{0}"', [watermarkText || tx('None')])
                      : tx('{0} total pages', [pageMap.length])}
                  </span>
                </div>
                <div className="blu-no-scrollbar flex gap-2.5 overflow-x-auto pb-1">
                  {pageMap.map((pg, idx) => {
                    const isSplitSelected = mode === 'split' && highlightedSplitPages.has(idx);
                    const isLandscape = pg.width > pg.height;
                    return (
                      <button
                        key={`${pg.fileIndex}-${pg.pageNumber}-${idx}`}
                        type="button"
                        onClick={() => {
                          setSelectedFileIdx(pg.fileIndex);
                          setViewerTab('source');
                        }}
                        className={`flex w-24 shrink-0 flex-col items-center rounded-xl border p-2.5 text-center transition ${
                          isSplitSelected
                            ? 'border-blu-electric bg-blu-electric/10'
                            : 'border-blu-border bg-white hover:border-blu-ink'
                        }`}
                      >
                        <div
                          className={`relative flex items-center justify-center rounded border border-blu-borderStrong bg-blu-iceSubtle text-[10px] font-bold text-blu-ink ${
                            isLandscape ? 'h-10 w-14' : 'h-14 w-10'
                          }`}
                        >
                          {idx + 1}
                          {mode === 'watermark' && watermarkText && (
                            <span className="pointer-events-none absolute -rotate-12 text-[7px] font-bold text-blu-electric/70">
                              {tx('WM')}
                            </span>
                          )}
                        </div>
                        <span className="mt-1.5 text-[10px] font-semibold text-blu-ink tabular-nums">
                          P{pg.pageNumber}
                        </span>
                        <span className="text-[9px] text-blu-inkMuted tabular-nums">
                          {pg.width}×{pg.height}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </ToolShell>
  );
}
