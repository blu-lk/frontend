'use client';

import { useEffect, useRef, useState } from 'react';
import { useT } from '@/lib/i18n';
import { Eraser } from 'lucide-react';

interface SignaturePadProps {
  label: string;
  inkColor?: string;
  height?: number;
  onChange: (dataUrl: string) => void;
}

export function SignaturePad({
  label,
  inkColor = '#19345F',
  height = 136,
  onChange,
}: SignaturePadProps) {
  const tx = useT();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const dprRef = useRef(2);
  const [hasStroke, setHasStroke] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.max(2, window.devicePixelRatio || 2);
    dprRef.current = dpr;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(260, Math.round(rect.width || 360));
    canvas.width = w * dpr;
    canvas.height = height * dpr;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.scale(dpr, dpr);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = inkColor;
    }
    // Re-size canvas only when height changes so switching ink color never wipes drawn strokes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [height]);

  function getPoint(e: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const logicalW = canvas.width / dprRef.current;
    const logicalH = canvas.height / dprRef.current;
    return {
      x: ((e.clientX - rect.left) / Math.max(1, rect.width)) * logicalW,
      y: ((e.clientY - rect.top) / Math.max(1, rect.height)) * logicalH,
    };
  }

  function handlePointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    canvas.setPointerCapture(e.pointerId);
    const { x, y } = getPoint(e);
    drawingRef.current = true;
    ctx.strokeStyle = inkColor;
    ctx.fillStyle = inkColor;
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.arc(x, y, 1.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x, y);
    setHasStroke(true);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawingRef.current) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const { x, y } = getPoint(e);
    ctx.lineTo(x, y);
    ctx.stroke();
    setHasStroke(true);
  }

  function handlePointerUp(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      canvas.releasePointerCapture(e.pointerId);
    } catch {
      // ignore if already released
    }
    onChange(canvas.toDataURL('image/png'));
  }

  function clear() {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasStroke(false);
    onChange('');
  }

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <span className="text-xs font-semibold text-blu-ink">{label}</span>
        <button
          type="button"
          onClick={clear}
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-blu-inkMuted transition hover:text-rose-600"
        >
          <Eraser className="h-3 w-3" />{' '}{tx('Clear')}
        </button>
      </div>
      <div className="relative overflow-hidden rounded-xl border border-dashed border-blu-borderStrong bg-white">
        <canvas
          ref={canvasRef}
          style={{ height: `${height}px` }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="block w-full cursor-crosshair touch-none"
        />
        {!hasStroke && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs text-blu-inkMuted">
            {tx('Draw signature with mouse or finger')}
          </div>
        )}
      </div>
    </div>
  );
}

