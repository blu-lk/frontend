'use client';

import { useEffect, useRef, useState } from 'react';
import { useT } from '@/lib/i18n';
import { Download, FlipHorizontal, ImageIcon, Pipette, RotateCcw, RotateCw } from 'lucide-react';
import { ToolShell } from '@/components/tools/ToolShell';

export default function ImageStudioPage() {
  const tx = useT();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [origSize, setOrigSize] = useState(0);
  const [origDims, setOrigDims] = useState({ w: 0, h: 0 });
  const [filename, setFilename] = useState('blu-image');

  const [format, setFormat] = useState<'image/webp' | 'image/jpeg' | 'image/png'>('image/webp');
  const [quality, setQuality] = useState(0.84);
  const [width, setWidth] = useState(0);
  const [height, setHeight] = useState(0);
  const [lockAspect, setLockAspect] = useState(true);
  const [rotation, setRotation] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [watermark, setWatermark] = useState('');
  const [outSize, setOutSize] = useState(0);
  const [pickedColor, setPickedColor] = useState<string | null>(null);

  function loadFile(file: File | undefined) {
    if (!file) return;
    setOrigSize(file.size);
    setFilename(file.name.replace(/\.[^.]+$/, ''));
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      setImgEl(img);
      setOrigDims({ w: img.naturalWidth, h: img.naturalHeight });
      setWidth(img.naturalWidth);
      setHeight(img.naturalHeight);
      setRotation(0);
      setFlipH(false);
      URL.revokeObjectURL(url);
    };
    img.src = url;
  }

  useEffect(() => {
    if (!imgEl || !canvasRef.current || width <= 0 || height <= 0) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const safeW = Math.max(16, Math.min(6000, width || 16));
    const safeH = Math.max(16, Math.min(6000, height || 16));
    const swapped = rotation % 180 !== 0;
    canvas.width = swapped ? safeH : safeW;
    canvas.height = swapped ? safeW : safeH;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (format === 'image/jpeg') {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.save();
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate((rotation * Math.PI) / 180);
    if (flipH) ctx.scale(-1, 1);
    ctx.drawImage(imgEl, -safeW / 2, -safeH / 2, safeW, safeH);
    ctx.restore();

    if (watermark.trim()) {
      ctx.save();
      ctx.font = `700 ${Math.max(18, Math.round(canvas.width / 22))}px sans-serif`;
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.strokeStyle = 'rgba(22,25,30,0.45)';
      ctx.lineWidth = 3;
      ctx.textAlign = 'right';
      ctx.strokeText(watermark.trim(), canvas.width - 24, canvas.height - 24);
      ctx.fillText(watermark.trim(), canvas.width - 24, canvas.height - 24);
      ctx.restore();
    }

    canvas.toBlob(
      (blob) => {
        if (blob) setOutSize(blob.size);
      },
      format,
      quality
    );
  }, [imgEl, width, height, rotation, flipH, watermark, format, quality]);

  function onCanvasClick(e: React.MouseEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = Math.floor(((e.clientX - rect.left) / rect.width) * canvas.width);
    const y = Math.floor(((e.clientY - rect.top) / rect.height) * canvas.height);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const [r, g, b] = ctx.getImageData(x, y, 1, 1).data;
    const hex = `#${[r, g, b].map((n) => n.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
    setPickedColor(`${hex} (rgb(${r}, ${g}, ${b}))`);
    navigator.clipboard?.writeText(hex).catch(() => {});
  }

  function download() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ext = format === 'image/webp' ? 'webp' : format === 'image/jpeg' ? 'jpg' : 'png';
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${filename}-blu.${ext}`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      },
      format,
      quality
    );
  }

  function applyMaxEdgePreset(maxEdge: number) {
    if (!origDims.w || !origDims.h) return;
    if (maxEdge <= 0) {
      setWidth(origDims.w);
      setHeight(origDims.h);
      return;
    }
    const longest = Math.max(origDims.w, origDims.h);
    const scale = Math.min(1, maxEdge / longest);
    setWidth(Math.max(16, Math.round(origDims.w * scale)));
    setHeight(Math.max(16, Math.round(origDims.h * scale)));
  }

  function resetTransforms() {
    if (!origDims.w || !origDims.h) return;
    setWidth(origDims.w);
    setHeight(origDims.h);
    setRotation(0);
    setFlipH(false);
    setWatermark('');
    setQuality(0.84);
  }

  const savingsPct = origSize > 0 && outSize > 0 ? Math.round(((origSize - outSize) / origSize) * 100) : 0;

  return (
    <ToolShell
      title={tx('Blu Image Studio')}
      subtitle={tx('Compress, resize, convert to WebP/JPEG/PNG, rotate, watermark, and sample pixel colors locally.')}
    >
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Preview Canvas */}
        <div className="blu-card p-6 lg:col-span-8">
          {!imgEl ? (
            <label
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const dropped = e.dataTransfer.files?.[0];
                if (dropped) loadFile(dropped);
              }}
              className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-blu-electric/35 bg-blu-warm/60 py-20 text-center transition-colors hover:border-blu-electric hover:bg-blu-ice/60"
            >
              <ImageIcon className="h-12 w-12 text-blu-electric" aria-hidden="true" />
              <span className="mt-3 text-sm font-bold text-blu-ink">
                {tx('Drop an image (PNG, JPG, WebP) or click to upload')}
              </span>
              <span className="mt-1 text-xs text-blu-inkMuted">
                {tx('Instant HTML5 Canvas rendering • Click image to pick any pixel color')}
              </span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => loadFile(e.target.files?.[0])}
              />
            </label>
          ) : (
            <div>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-blu-inkSecondary">
                  {tx('Original: {0} KB ({1}×{2}) → Output:', [(origSize / 1024).toFixed(1), origDims.w, origDims.h])}{' '}
                  <strong className="text-blu-ink">{tx('{0} KB', [(outSize / 1024).toFixed(1)])}</strong>
                  {savingsPct > 0 && (
                    <span className="ml-2 rounded-full bg-emerald-100 px-2 py-0.5 font-bold text-emerald-700">
                      {tx('-{0}% smaller', [savingsPct])}
                    </span>
                  )}
                </span>
                <label className="cursor-pointer font-semibold text-blu-action hover:underline">
                  {tx('Replace Image')}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => loadFile(e.target.files?.[0])}
                  />
                </label>
              </div>

              <div className="overflow-hidden rounded-2xl border border-blu-border bg-[repeating-conic-gradient(#e9edf4_0%_25%,white_0%_50%)] bg-[length:20px_20px] p-4 flex justify-center">
                <canvas
                  ref={canvasRef}
                  onClick={onCanvasClick}
                  title={tx('Click any pixel to copy its HEX color')}
                  className="max-h-[480px] max-w-full cursor-crosshair rounded-lg shadow-blu-soft"
                />
              </div>

              {pickedColor && (
                <div className="mt-3 inline-flex items-center gap-2 rounded-xl border border-blu-border bg-white px-3 py-1.5 text-xs font-semibold text-blu-ink">
                  <Pipette className="h-3.5 w-3.5 text-blu-electric" />
                  {tx('Copied pixel: {0}', [pickedColor])}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Controls */}
        <div className="blu-card p-6 space-y-5 lg:col-span-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-extrabold text-blu-ink">{tx('Transform & Export')}</h2>
            {imgEl && (
              <button
                type="button"
                onClick={resetTransforms}
                className="inline-flex items-center gap-1 text-xs font-semibold text-blu-inkMuted hover:text-blu-ink"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                {tx('Reset')}
              </button>
            )}
          </div>

          {imgEl && (
            <div>
              <span className="text-xs font-semibold text-blu-ink">{tx('Quick Resize Presets')}</span>
              <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                {(
                  [
                    [1280, 'WhatsApp (1280px)'],
                    [1600, 'Portfolio (1600px)'],
                    [600, 'Avatar (600px)'],
                    [0, 'Original Size'],
                  ] as const
                ).map(([edge, label]) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => applyMaxEdgePreset(edge)}
                    className="rounded-lg border border-blu-border bg-blu-warm/60 px-2.5 py-1.5 text-[11px] font-semibold text-blu-ink transition-colors hover:border-blu-electric hover:bg-blu-ice"
                  >
                    {tx(label)}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <label className="text-xs font-semibold text-blu-ink">{tx('Output Format')}</label>
            <div className="mt-1.5 grid grid-cols-3 gap-2">
              {(
                [
                  ['image/webp', 'WebP'],
                  ['image/jpeg', 'JPEG'],
                  ['image/png', 'PNG'],
                ] as const
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setFormat(val)}
                  className={`rounded-xl py-2 text-xs font-bold transition-colors ${
                    format === val
                      ? 'bg-blu-ink text-white'
                      : 'border border-blu-border bg-white text-blu-inkSecondary hover:border-blu-ink'
                  }`}
                >
                  {tx(label)}
                </button>
              ))}
            </div>
          </div>

          {format !== 'image/png' && (
            <div>
              <label className="text-xs font-semibold text-blu-ink">
                {tx('Quality: {0}%', [Math.round(quality * 100)])}
              </label>
              <input
                type="range"
                min={0.1}
                max={1}
                step={0.02}
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="mt-1 w-full accent-blu-electric"
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-blu-ink">{tx('Width (px)')}</label>
              <input
                type="number"
                min={1}
                value={width || ''}
                onChange={(e) => {
                  const w = Number(e.target.value) || 0;
                  setWidth(w);
                  if (lockAspect && origDims.w > 0) {
                    setHeight(Math.round((w * origDims.h) / origDims.w));
                  }
                }}
                className="blu-input mt-1 !py-2"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-blu-ink">{tx('Height (px)')}</label>
              <input
                type="number"
                min={1}
                value={height || ''}
                onChange={(e) => {
                  const h = Number(e.target.value) || 0;
                  setHeight(h);
                  if (lockAspect && origDims.h > 0) {
                    setWidth(Math.round((h * origDims.w) / origDims.h));
                  }
                }}
                className="blu-input mt-1 !py-2"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs font-medium text-blu-ink">
            <input
              type="checkbox"
              checked={lockAspect}
              onChange={(e) => setLockAspect(e.target.checked)}
              className="accent-blu-electric"
            />
            {tx('Lock aspect ratio')}
          </label>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setRotation((r) => (r + 90) % 360)}
              className="blu-btn-outline !py-2.5 !text-xs"
            >
              <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />{' '}{tx('Rotate 90°')}
            </button>
            <button
              type="button"
              onClick={() => setFlipH((f) => !f)}
              className="blu-btn-outline !py-2.5 !text-xs"
            >
              <FlipHorizontal className="h-3.5 w-3.5" aria-hidden="true" />{' '}{tx('Flip')}
            </button>
          </div>

          <div>
            <label className="text-xs font-semibold text-blu-ink">{tx('Text Watermark (Optional)')}</label>
            <input
              value={watermark}
              onChange={(e) => setWatermark(e.target.value)}
              placeholder={tx('© blu.lk')}
              className="blu-input mt-1"
            />
          </div>

          <button
            onClick={download}
            disabled={!imgEl}
            className="blu-btn-primary w-full !py-3.5"
          >
            <Download className="h-4 w-4" />{' '}{tx('Download Processed Image')}
          </button>
        </div>
      </div>
    </ToolShell>
  );
}
