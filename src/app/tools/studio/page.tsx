'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useT } from '@/lib/i18n';
import {
  ArrowLeftRight,
  Columns2,
  Download,
  ImagePlus,
  Layers,
  MessageCircle,
  MoveHorizontal,
  RotateCcw,
  Rows2,
  Share2,
  Sparkles,
  Trash2,
  Upload,
  UserCheck,
} from 'lucide-react';
import { ToolShell } from '@/components/tools/ToolShell';
import { useAuth } from '@/lib/auth';
import { apiFetch } from '@/lib/api';
import type { ProfessionalProfileDetail } from '@/types/pro';

type CompareLayout = 'split' | 'side-by-side' | 'top-bottom';
type CompareAspect = '16:10' | '1:1' | '4:5';
type PosterFormat = 'square' | 'wide';
type PosterBg = '#19345F' | '#3268C6' | '#FFFFFF';

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

/** Draws the official BLU twin-peak architectural vector mark directly on any canvas. */
function drawBluMark(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  height: number,
  color: string
) {
  const scale = height / 64;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = color;
  // Left peak
  ctx.beginPath();
  ctx.moveTo(2, 54);
  ctx.lineTo(17, 6);
  ctx.lineTo(31, 22);
  ctx.closePath();
  ctx.fill();
  // Right peak with elongated right wing
  ctx.beginPath();
  ctx.moveTo(31, 22);
  ctx.lineTo(45, 6);
  ctx.lineTo(66, 60);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) {
        lines.push(current);
        if (lines.length === maxLines) return lines;
      }
      current = word;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

/** Draws an image using CSS object-fit: cover math inside (dx, dy, dw, dh). */
function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number
) {
  const iw = img.naturalWidth || img.width || 1;
  const ih = img.naturalHeight || img.height || 1;
  const scale = Math.max(dw / iw, dh / ih);
  const sw = dw / scale;
  const sh = dh / scale;
  const sx = (iw - sw) / 2;
  const sy = (ih - sh) / 2;
  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
}

function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not decode image'));
    img.src = src;
  });
}

/**
 * Creates a genuinely matching pixel-aligned Before & After DB-Panel sample pair
 * so the comparator demonstrates an honest, coherent skilled-trade transformation
 * until the worker uploads their own site photos.
 */
function createSampleBeforeAfterPair(): { before: string; after: string } {
  if (typeof document === 'undefined') return { before: '', after: '' };
  const W = 1200;
  const H = 750;

  const drawWallAndBox = (ctx: CanvasRenderingContext2D, isAfter: boolean) => {
    // Wall background (same geometry in both frames!)
    ctx.fillStyle = isAfter ? '#F3F6FC' : '#DDD9D0';
    ctx.fillRect(0, 0, W, H);

    // Subtle tile / plaster wall grid lines
    ctx.strokeStyle = isAfter ? 'rgba(25,52,95,0.06)' : 'rgba(60,52,42,0.12)';
    ctx.lineWidth = 2;
    for (let x = 0; x <= W; x += 100) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 0; y <= H; y += 100) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    if (!isAfter) {
      // Aged stain patches around old wiring entry
      ctx.fillStyle = 'rgba(110, 88, 62, 0.16)';
      ctx.beginPath();
      ctx.arc(600, 120, 110, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(410, 560, 80, 0, Math.PI * 2);
      ctx.fill();
    }

    // Conduit entries at top of panel (aligned!)
    if (isAfter) {
      ctx.fillStyle = '#CBD6E8';
      ctx.strokeStyle = '#6B7E9D';
      ctx.lineWidth = 3;
      [410, 480, 560, 640, 720, 790].forEach((cx) => {
        ctx.fillRect(cx - 12, 0, 24, 155);
        ctx.strokeRect(cx - 12, 0, 24, 155);
        // PVC gland collars
        ctx.fillStyle = '#19345F';
        ctx.fillRect(cx - 16, 138, 32, 18);
        ctx.fillStyle = '#CBD6E8';
      });
    } else {
      // Exposed tangled surface wires
      const wireColors = ['#7F1D1D', '#374151', '#92400E', '#1F2937', '#6B7280', '#991B1B'];
      wireColors.forEach((col, i) => {
        ctx.strokeStyle = col;
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(395 + i * 76, 0);
        ctx.bezierCurveTo(
          360 + i * 95,
          65 + (i % 2) * 35,
          670 - i * 40,
          95,
          440 + i * 62,
          165
        );
        ctx.stroke();
      });
    }

    // Outer Distribution Board Enclosure (IDENTICAL position & size!)
    const bx = 260;
    const by = 152;
    const bw = 680;
    const bh = 448;

    drawRoundedRect(ctx, bx, by, bw, bh, 18);
    ctx.fillStyle = isAfter ? '#FFFFFF' : '#C9C3B8';
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = isAfter ? '#19345F' : '#57534E';
    ctx.stroke();

    // Inner backplate
    drawRoundedRect(ctx, bx + 26, by + 26, bw - 52, bh - 52, 10);
    ctx.fillStyle = isAfter ? '#EDF3FF' : '#B4AEA2';
    ctx.fill();

    if (isAfter) {
      // Neat Neutral & Earth Busbars
      ctx.fillStyle = '#3268C6';
      ctx.fillRect(bx + 54, by + 54, 240, 22);
      ctx.fillStyle = '#059669';
      ctx.fillRect(bx + 386, by + 54, 240, 22);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 13px system-ui, sans-serif';
      ctx.fillText('NEUTRAL BAR (N)', bx + 68, by + 70);
      ctx.fillText('EARTH BAR (E / CPC)', bx + 402, by + 70);

      // DIN Rail
      ctx.fillStyle = '#94A3B8';
      ctx.fillRect(bx + 48, by + 195, bw - 96, 18);

      // Main Isolator + 30mA RCCB + 6 Labeled MCBs
      const breakers = [
        { label: 'MAIN', rating: '63A', w: 72, color: '#19345F', accent: '#3268C6' },
        { label: 'RCCB', rating: '30mA', w: 72, color: '#19345F', accent: '#059669' },
        { label: 'AC 1', rating: '20A', w: 56, color: '#FFFFFF', accent: '#3268C6' },
        { label: 'AC 2', rating: '20A', w: 56, color: '#FFFFFF', accent: '#3268C6' },
        { label: 'SOCKETS', rating: '32A', w: 56, color: '#FFFFFF', accent: '#3268C6' },
        { label: 'KITCHEN', rating: '20A', w: 56, color: '#FFFFFF', accent: '#3268C6' },
        { label: 'LIGHTS', rating: '10A', w: 56, color: '#FFFFFF', accent: '#3268C6' },
        { label: 'SOLAR', rating: '25A', w: 56, color: '#FFFFFF', accent: '#3268C6' },
      ];

      let cx = bx + 64;
      breakers.forEach((b) => {
        drawRoundedRect(ctx, cx, by + 128, b.w, 152, 8);
        ctx.fillStyle = b.color;
        ctx.fill();
        ctx.strokeStyle = '#19345F';
        ctx.lineWidth = 2.5;
        ctx.stroke();

        // Neat color-coded wire dropping straight down into breaker
        ctx.strokeStyle = b.accent;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(cx + b.w / 2, by + 76);
        ctx.lineTo(cx + b.w / 2, by + 128);
        ctx.stroke();

        // Toggle switch (ON)
        drawRoundedRect(ctx, cx + 10, by + 186, b.w - 20, 26, 5);
        ctx.fillStyle = b.accent;
        ctx.fill();

        // Rating & Label
        ctx.fillStyle = b.color === '#FFFFFF' ? '#19345F' : '#FFFFFF';
        ctx.font = '800 12px system-ui, sans-serif';
        ctx.fillText(b.rating, cx + 10, by + 156);
        ctx.font = '700 10px system-ui, sans-serif';
        ctx.fillText(b.label, cx + 8, by + 258);

        cx += b.w + 10;
      });

      // Printed Circuit Directory Strip
      drawRoundedRect(ctx, bx + 54, by + 312, bw - 108, 72, 10);
      ctx.fillStyle = '#19345F';
      ctx.fill();
      ctx.fillStyle = '#8CB7EE';
      ctx.font = '700 13px system-ui, sans-serif';
      ctx.fillText('BS 7671 TESTED CIRCUIT DIRECTORY · 30mA EARTH LEAKAGE VERIFIED', bx + 78, by + 344);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '600 15px system-ui, sans-serif';
      ctx.fillText('Loop Impedance: 1.2 Ω   ·   RCD Trip: 18ms   ·   Clean PVC Trunking', bx + 78, by + 368);
    } else {
      // Old tangled unsafe fuse box with crooked fuses & loose loops
      ctx.fillStyle = '#78716C';
      ctx.fillRect(bx + 48, by + 195, bw - 96, 18);

      // Loose tangled interior wires
      const messColors = ['#991B1B', '#1F2937', '#B45309', '#3F3F46', '#7C2D12'];
      for (let i = 0; i < 12; i++) {
        ctx.strokeStyle = messColors[i % messColors.length];
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.moveTo(bx + 70 + i * 48, by + 40);
        ctx.bezierCurveTo(
          bx + 120 + ((i * 73) % 420),
          by + 160 + ((i * 41) % 140),
          bx + 80 + ((i * 97) % 460),
          by + 270,
          bx + 90 + i * 46,
          by + 370
        );
        ctx.stroke();
      }

      // Old porcelain rewireable fuse carriers (crooked/aged)
      for (let i = 0; i < 5; i++) {
        const fx = bx + 86 + i * 104;
        ctx.save();
        ctx.translate(fx + 32, by + 198);
        ctx.rotate((i % 2 === 0 ? -1 : 1) * 0.05);
        drawRoundedRect(ctx, -32, -62, 64, 124, 6);
        ctx.fillStyle = '#E7E5E4';
        ctx.fill();
        ctx.strokeStyle = '#57534E';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.fillStyle = '#78716C';
        ctx.fillRect(-16, -24, 32, 48);
        ctx.restore();
      }

      // Unlabeled warning strip
      drawRoundedRect(ctx, bx + 54, by + 312, bw - 108, 72, 10);
      ctx.fillStyle = '#44403C';
      ctx.fill();
      ctx.fillStyle = '#FCD34D';
      ctx.font = '700 14px system-ui, sans-serif';
      ctx.fillText('OLD FUSE BOARD · UNLABELED CIRCUITS · NO 30mA RCCB PROTECTION', bx + 78, by + 354);
    }

    // Subtle bottom watermark noting it is a sample preview
    ctx.fillStyle = isAfter ? 'rgba(25,52,95,0.65)' : 'rgba(68,64,60,0.75)';
    ctx.font = '600 18px system-ui, sans-serif';
    ctx.fillText(
      isAfter
        ? 'SAMPLE PREVIEW: AFTER UPGRADE (UPLOAD YOUR REAL SITE PHOTO)'
        : 'SAMPLE PREVIEW: BEFORE WORK (UPLOAD YOUR REAL SITE PHOTO)',
      42,
      H - 32
    );
  };

  const make = (isAfter: boolean) => {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const ctx = c.getContext('2d');
    if (ctx) drawWallAndBox(ctx, isAfter);
    return c.toDataURL('image/png');
  };

  return { before: make(false), after: make(true) };
}

export default function BluStudioPage() {
  const tx = useT();
  const { authenticated } = useAuth();
  const [myProfile, setMyProfile] = useState<ProfessionalProfileDetail | null>(null);
  const [tab, setTab] = useState<'compare' | 'poster'>('compare');

  // Before / After comparator state
  const [samplePair, setSamplePair] = useState<{ before: string; after: string }>({
    before: '',
    after: '',
  });
  const [beforeUrl, setBeforeUrl] = useState('');
  const [afterUrl, setAfterUrl] = useState('');
  const [usingCustomBefore, setUsingCustomBefore] = useState(false);
  const [usingCustomAfter, setUsingCustomAfter] = useState(false);
  const [layout, setLayout] = useState<CompareLayout>('split');
  const [aspect, setAspect] = useState<CompareAspect>('16:10');
  const [splitPct, setSplitPct] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const [jobTitle, setJobTitle] = useState('DB Panel & 30mA RCCB Upgrade');
  const [jobDistrict, setJobDistrict] = useState('Colombo 05');
  const [showFooterBar, setShowFooterBar] = useState(true);
  const [comparePhone, setComparePhone] = useState('+94 77 123 4567');
  const [compareWorker, setCompareWorker] = useState('Your Name or Trade Crew');
  const [compareError, setCompareError] = useState('');
  const [exportingCompare, setExportingCompare] = useState(false);
  const [compareStatus, setCompareStatus] = useState('');

  const compareStageRef = useRef<HTMLDivElement | null>(null);

  // Promo Poster Canvas state
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [posterFormat, setPosterFormat] = useState<PosterFormat>('square');
  const [posterPhotoUrl, setPosterPhotoUrl] = useState('');
  const [posterPhotoImg, setPosterPhotoImg] = useState<HTMLImageElement | null>(null);
  const [headline, setHeadline] = useState('AC Deep Service & Gas Check');
  const [subline, setSubline] = useState('Colombo, Dehiwala & Gampaha · Clean work with warranty');
  const [price, setPrice] = useState('From LKR 6,500');
  const [phone, setPhone] = useState('+94 77 123 4567');
  const [workerLabel, setWorkerLabel] = useState('BLU SKILLED PROFESSIONAL');
  const [posterBg, setPosterBg] = useState<PosterBg>('#19345F');
  const [posterStatus, setPosterStatus] = useState('');

  // Generate pixel-aligned sample demo pair on mount (no hydration mismatch)
  useEffect(() => {
    const pair = createSampleBeforeAfterPair();
    setSamplePair(pair);
    setBeforeUrl((prev) => prev || pair.before);
    setAfterUrl((prev) => prev || pair.after);
  }, []);

  // Load authenticated professional profile for 1-tap auto-fill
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

  // Decode poster photo when changed
  useEffect(() => {
    if (!posterPhotoUrl) {
      setPosterPhotoImg(null);
      return;
    }
    let active = true;
    loadHtmlImage(posterPhotoUrl)
      .then((img) => {
        if (active) setPosterPhotoImg(img);
      })
      .catch(() => {
        if (active) setPosterPhotoImg(null);
      });
    return () => {
      active = false;
    };
  }, [posterPhotoUrl]);

  function fillFromProfile() {
    if (!myProfile) return;
    const contact = myProfile.whatsapp_number || myProfile.phone || '';
    if (myProfile.name) {
      setCompareWorker(myProfile.name);
      setWorkerLabel(myProfile.name.toUpperCase());
    }
    if (myProfile.district) {
      setJobDistrict(myProfile.district);
      setSubline(
        `${myProfile.district}${myProfile.headline ? ` · ${myProfile.headline}` : ' · Verified BLU Profile'}`
      );
    }
    if (contact) {
      setComparePhone(contact);
      setPhone(contact);
    }
    if (myProfile.primary_category?.name) {
      setHeadline(myProfile.primary_category.name);
    }
  }

  function handleUpload(file: File | undefined, target: 'before' | 'after' | 'poster') {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setCompareError(tx('Please choose a valid image file (JPG, PNG, or WebP).'));
      return;
    }
    setCompareError('');
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      if (target === 'before') {
        setBeforeUrl(reader.result);
        setUsingCustomBefore(true);
      } else if (target === 'after') {
        setAfterUrl(reader.result);
        setUsingCustomAfter(true);
      } else {
        setPosterPhotoUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  function swapBeforeAfter() {
    setBeforeUrl(afterUrl);
    setAfterUrl(beforeUrl);
    setUsingCustomBefore(usingCustomAfter);
    setUsingCustomAfter(usingCustomBefore);
  }

  function resetSamples() {
    setBeforeUrl(samplePair.before);
    setAfterUrl(samplePair.after);
    setUsingCustomBefore(false);
    setUsingCustomAfter(false);
    setSplitPct(50);
    setCompareError('');
  }

  // Pointer drag tracking on the comparison stage (1:1 tracking, pointer capture)
  const updateSplitFromClientX = useCallback((clientX: number) => {
    const el = compareStageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = Math.min(96, Math.max(4, ((clientX - rect.left) / Math.max(1, rect.width)) * 100));
    setSplitPct(Math.round(pct));
  }, []);

  function onStagePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (layout !== 'split') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    updateSplitFromClientX(e.clientX);
  }

  function onStagePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!isDragging || layout !== 'split') return;
    updateSplitFromClientX(e.clientX);
  }

  function onStagePointerUp(e: React.PointerEvent<HTMLDivElement>) {
    if (!isDragging) return;
    setIsDragging(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore if already released
    }
  }

  /** Renders the high-res Before & After comparison onto an offscreen canvas for download / share. */
  async function renderComparisonCanvas(): Promise<HTMLCanvasElement> {
    const [beforeImg, afterImg] = await Promise.all([
      loadHtmlImage(beforeUrl),
      loadHtmlImage(afterUrl),
    ]);

    const footerH = showFooterBar ? 124 : 0;
    const photoW = aspect === '4:5' ? 1080 : 1280;
    const photoH =
      aspect === '1:1' ? 1280 - footerH : aspect === '4:5' ? 1350 - footerH : 800;

    const canvas = document.createElement('canvas');
    canvas.width = photoW;
    canvas.height = photoH + footerH;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable');

    ctx.fillStyle = '#19345F';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const drawBadge = (label: string, x: number, y: number, isAfter: boolean) => {
      ctx.font = '800 22px system-ui, sans-serif';
      const tw = ctx.measureText(label).width;
      const bw = tw + 34;
      const bh = 42;
      drawRoundedRect(ctx, x, y, bw, bh, 10);
      ctx.fillStyle = isAfter ? '#3268C6' : 'rgba(25, 52, 95, 0.88)';
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(label, x + 17, y + 29);
    };

    if (layout === 'side-by-side') {
      const gap = 8;
      const halfW = (photoW - gap) / 2;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, halfW, photoH);
      ctx.clip();
      drawImageCover(ctx, beforeImg, 0, 0, halfW, photoH);
      ctx.restore();

      ctx.save();
      ctx.beginPath();
      ctx.rect(halfW + gap, 0, halfW, photoH);
      ctx.clip();
      drawImageCover(ctx, afterImg, halfW + gap, 0, halfW, photoH);
      ctx.restore();

      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(halfW, 0, gap, photoH);

      drawBadge('BEFORE', 24, 24, false);
      drawBadge('AFTER', halfW + gap + 24, 24, true);
    } else if (layout === 'top-bottom') {
      const gap = 8;
      const halfH = (photoH - gap) / 2;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, photoW, halfH);
      ctx.clip();
      drawImageCover(ctx, beforeImg, 0, 0, photoW, halfH);
      ctx.restore();

      ctx.save();
      ctx.beginPath();
      ctx.rect(0, halfH + gap, photoW, halfH);
      ctx.clip();
      drawImageCover(ctx, afterImg, 0, halfH + gap, photoW, halfH);
      ctx.restore();

      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, halfH, photoW, gap);

      drawBadge('BEFORE', 24, 24, false);
      drawBadge('AFTER', 24, halfH + gap + 24, true);
    } else {
      // Split Slider Snapshot at splitPct
      const splitX = Math.round((photoW * splitPct) / 100);
      drawImageCover(ctx, afterImg, 0, 0, photoW, photoH);

      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, splitX, photoH);
      ctx.clip();
      drawImageCover(ctx, beforeImg, 0, 0, photoW, photoH);
      ctx.restore();

      // Crisp vertical split divider + handle ring
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(splitX - 3, 0, 6, photoH);

      ctx.beginPath();
      ctx.arc(splitX, photoH / 2, 28, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#3268C6';
      ctx.stroke();

      // Left/Right chevrons inside circle
      ctx.fillStyle = '#19345F';
      ctx.font = '800 22px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('◀ ▶', splitX, photoH / 2 + 8);
      ctx.textAlign = 'left';

      drawBadge('BEFORE', 24, 24, false);
      ctx.font = '800 22px system-ui, sans-serif';
      const afterW = ctx.measureText('AFTER').width + 34;
      drawBadge('AFTER', photoW - afterW - 24, 24, true);
    }

    if (showFooterBar) {
      const fy = photoH;
      ctx.fillStyle = '#19345F';
      ctx.fillRect(0, fy, photoW, footerH);
      ctx.fillStyle = '#3268C6';
      ctx.fillRect(0, fy, photoW, 5);

      // Left: Job Title & District
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 30px system-ui, sans-serif';
      const titleLine = wrapCanvasText(ctx, jobTitle || 'Completed Trade Project', photoW - 380, 1)[0] || '';
      ctx.fillText(titleLine, 34, fy + 52);

      ctx.fillStyle = '#B7CFF0';
      ctx.font = '600 21px system-ui, sans-serif';
      const meta = [compareWorker, jobDistrict, comparePhone].filter(Boolean).join('  ·  ');
      ctx.fillText(meta.slice(0, 74), 34, fy + 92);

      // Right: Official BLU Twin-Peak Mark + Right-Aligned URL (never clips off right edge)
      const slugLabel = myProfile?.slug ? `blu.lk/in/${myProfile.slug}` : 'blu.lk';
      ctx.font = '600 17px system-ui, sans-serif';
      const clippedUrl = wrapCanvasText(ctx, slugLabel, 300, 1)[0] || 'blu.lk';
      const rightX = photoW - 34;
      ctx.textAlign = 'right';
      ctx.fillStyle = '#DAEAFE';
      ctx.font = '800 26px system-ui, sans-serif';
      ctx.fillText('BLU', rightX, fy + 56);
      drawBluMark(ctx, rightX - 96, fy + 26, 36, '#DAEAFE');
      ctx.fillStyle = '#8CB7EE';
      ctx.font = '600 17px system-ui, sans-serif';
      ctx.fillText(clippedUrl, rightX, fy + 92);
      ctx.textAlign = 'left';
    }

    return canvas;
  }

  async function downloadComparison(format: 'png' | 'jpeg') {
    if (!beforeUrl || !afterUrl) return;
    setExportingCompare(true);
    setCompareError('');
    setCompareStatus('');
    try {
      const canvas = await renderComparisonCanvas();
      const mime = format === 'png' ? 'image/png' : 'image/jpeg';
      const dataUrl = canvas.toDataURL(mime, 0.92);
      const a = document.createElement('a');
      a.href = dataUrl;
      const slug = (jobTitle || 'project')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 32);
      a.download = `blu-before-after-${slug || 'work'}.${format === 'png' ? 'png' : 'jpg'}`;
      a.click();
      setCompareStatus(tx('Downloaded high-resolution Before & After card.'));
      setTimeout(() => setCompareStatus(''), 3500);
    } catch {
      setCompareError(tx('Could not export images. Try re-uploading your photos.'));
    } finally {
      setExportingCompare(false);
    }
  }

  async function shareComparisonWhatsApp() {
    setExportingCompare(true);
    setCompareError('');
    try {
      const canvas = await renderComparisonCanvas();
      const caption = [
        `Before & After: ${jobTitle}`,
        [compareWorker, jobDistrict].filter(Boolean).join(' · '),
        comparePhone ? `WhatsApp / Call: ${comparePhone}` : '',
        myProfile?.slug ? `Blu Profile: https://blu.lk/in/${myProfile.slug}` : 'https://blu.lk',
      ]
        .filter(Boolean)
        .join('\n');

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((b) => resolve(b), 'image/jpeg', 0.92)
      );

      if (blob && typeof navigator !== 'undefined' && navigator.share) {
        const file = new File([blob], 'blu-before-after.jpg', { type: 'image/jpeg' });
        if (!navigator.canShare || navigator.canShare({ files: [file] })) {
          await navigator.share({ title: jobTitle, text: caption, files: [file] });
          setCompareStatus(tx('Shared via device share sheet.'));
          setTimeout(() => setCompareStatus(''), 3000);
          return;
        }
      }

      // Desktop fallback: download image + open WhatsApp with caption
      if (blob) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'blu-before-after.jpg';
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1500);
      }
      window.open(`https://wa.me/?text=${encodeURIComponent(caption)}`, '_blank', 'noopener,noreferrer');
      setCompareStatus(tx('Image downloaded and WhatsApp opened. Attach the saved image to send.'));
      setTimeout(() => setCompareStatus(''), 4500);
    } catch {
      // User cancelled native share sheet or browser blocked popup
    } finally {
      setExportingCompare(false);
    }
  }

  // Render Promo Poster Canvas live
  useEffect(() => {
    if (tab !== 'poster' || !canvasRef.current) return;
    const c = canvasRef.current;
    const ctx = c.getContext('2d');
    if (!ctx) return;

    const W = posterFormat === 'square' ? 1080 : 1280;
    const H = posterFormat === 'square' ? 1080 : 720;
    c.width = W;
    c.height = H;

    const isWhite = posterBg === '#FFFFFF';
    const hasPhoto = Boolean(posterPhotoImg);

    ctx.fillStyle = posterBg;
    ctx.fillRect(0, 0, W, H);

    if (hasPhoto && posterPhotoImg) {
      if (posterFormat === 'square') {
        // Top 48% crisp job photo, bottom 52% clean BLU typographic panel
        const photoH = Math.round(H * 0.46);
        drawImageCover(ctx, posterPhotoImg, 0, 0, W, photoH);
        const grad = ctx.createLinearGradient(0, photoH - 120, 0, photoH);
        grad.addColorStop(0, 'rgba(25,52,95,0)');
        grad.addColorStop(1, posterBg);
        ctx.fillStyle = grad;
        ctx.fillRect(0, photoH - 120, W, 122);
      } else {
        // Right 46% crisp job photo, left 54% clean BLU panel
        const photoX = Math.round(W * 0.54);
        drawImageCover(ctx, posterPhotoImg, photoX, 0, W - photoX, H);
        const grad = ctx.createLinearGradient(photoX, 0, photoX + 110, 0);
        grad.addColorStop(0, posterBg);
        grad.addColorStop(1, 'rgba(25,52,95,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(photoX - 2, 0, 114, H);
      }
    } else {
      // Subtle architectural blueprint grid lines when no photo uploaded
      ctx.strokeStyle = isWhite ? 'rgba(50,104,198,0.08)' : 'rgba(218,234,254,0.08)';
      ctx.lineWidth = 1.5;
      for (let x = 0; x <= W; x += 72) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H);
        ctx.stroke();
      }
      for (let y = 0; y <= H; y += 72) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }
    }

    // Content layout coordinates
    const padX = 68;
    const contentTop =
      hasPhoto && posterFormat === 'square' ? Math.round(H * 0.48) + 22 : 76;
    const textMaxW =
      hasPhoto && posterFormat === 'wide' ? Math.round(W * 0.48) : W - padX * 2;

    // Top-left BLU Mark + Worker / Brand Eyebrow
    const markColor = isWhite ? '#3268C6' : '#DAEAFE';
    if (!(hasPhoto && posterFormat === 'square')) {
      drawBluMark(ctx, padX, contentTop, 38, markColor);
      ctx.fillStyle = isWhite ? '#3268C6' : '#8CB7EE';
      ctx.font = '800 22px system-ui, sans-serif';
      ctx.fillText((workerLabel || 'BLU SKILLED PROFESSIONAL').slice(0, 38), padX + 54, contentTop + 28);
    } else {
      // Badge on top-left of photo
      drawRoundedRect(ctx, 40, 40, 178, 56, 14);
      ctx.fillStyle = 'rgba(25, 52, 95, 0.9)';
      ctx.fill();
      drawBluMark(ctx, 56, 51, 32, '#DAEAFE');
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 24px system-ui, sans-serif';
      ctx.fillText('BLU.LK', 102, 76);

      ctx.fillStyle = isWhite ? '#3268C6' : '#8CB7EE';
      ctx.font = '800 22px system-ui, sans-serif';
      ctx.fillText((workerLabel || 'BLU SKILLED PROFESSIONAL').slice(0, 42), padX, contentTop + 18);
    }

    // Wrapped Headline (no abrupt mid-word cutoffs or footer overlap on 1:1 photo posters!)
    const compactSquare = hasPhoto && posterFormat === 'square';
    const headlineSize = compactSquare ? 48 : posterFormat === 'wide' ? 56 : 68;
    ctx.fillStyle = isWhite ? '#19345F' : '#FFFFFF';
    ctx.font = `800 ${headlineSize}px system-ui, sans-serif`;
    const headLines = wrapCanvasText(ctx, headline || 'Skilled Trade Services', textMaxW, compactSquare ? 2 : 3);
    let y = contentTop + (compactSquare ? 74 : 112);
    for (const line of headLines) {
      ctx.fillText(line, padX, y);
      y += headlineSize + 8;
    }

    // Wrapped Subline
    ctx.fillStyle = isWhite ? '#4A5D7A' : '#DAEAFE';
    ctx.font = '500 25px system-ui, sans-serif';
    const subLines = wrapCanvasText(ctx, subline, textMaxW, 2);
    y += 4;
    for (const line of subLines) {
      ctx.fillText(line, padX, y);
      y += 33;
    }

    // Bottom Contact Footer Strip Y coordinate
    const footY = H - 72;

    // Price / Offer Pill (clamped above footer divider)
    if (price.trim()) {
      const pillH = compactSquare ? 64 : 74;
      const pillY = Math.min(y + 12, footY - 48 - pillH);
      ctx.font = `800 ${compactSquare ? 30 : 34}px system-ui, sans-serif`;
      const pillText = price.trim().slice(0, 32);
      const pillW = Math.min(textMaxW, Math.max(220, ctx.measureText(pillText).width + 60));
      drawRoundedRect(ctx, padX, pillY, pillW, pillH, 16);
      ctx.fillStyle = isWhite ? '#19345F' : '#FFFFFF';
      ctx.fill();
      ctx.fillStyle = isWhite ? '#FFFFFF' : '#19345F';
      ctx.fillText(pillText, padX + 30, pillY + (compactSquare ? 42 : 48));
    }

    // Bottom Contact Footer Strip
    ctx.fillStyle = isWhite ? '#D4E2F7' : 'rgba(218, 234, 254, 0.22)';
    ctx.fillRect(padX, footY - 38, textMaxW, 2);

    ctx.fillStyle = isWhite ? '#19345F' : '#FFFFFF';
    ctx.font = '800 28px system-ui, sans-serif';
    ctx.fillText(`WhatsApp / Call: ${phone}`, padX, footY + 6);

    ctx.fillStyle = isWhite ? '#3268C6' : '#8CB7EE';
    ctx.font = '700 20px system-ui, sans-serif';
    const brandFoot = myProfile?.slug ? `blu.lk/in/${myProfile.slug}` : 'blu.lk';
    const bw = ctx.measureText(brandFoot).width;
    if (posterFormat === 'square' || !hasPhoto) {
      ctx.fillText(brandFoot, W - padX - bw, footY + 6);
    }
  }, [
    tab,
    posterFormat,
    posterPhotoImg,
    headline,
    subline,
    price,
    phone,
    workerLabel,
    posterBg,
    myProfile?.slug,
  ]);

  function downloadPoster() {
    if (!canvasRef.current) return;
    const a = document.createElement('a');
    a.href = canvasRef.current.toDataURL('image/png');
    a.download = `blu-promo-poster-${posterFormat}.png`;
    a.click();
    setPosterStatus(tx('Poster downloaded as high-resolution PNG.'));
    setTimeout(() => setPosterStatus(''), 3000);
  }

  async function sharePosterWhatsApp() {
    const c = canvasRef.current;
    if (!c) return;
    const caption = `${headline}\n${subline}\n${price}\nContact: ${phone}${
      myProfile?.slug ? `\nhttps://blu.lk/in/${myProfile.slug}` : '\nhttps://blu.lk'
    }`;
    const blob = await new Promise<Blob | null>((resolve) => c.toBlob((b) => resolve(b), 'image/png'));
    if (blob && typeof navigator !== 'undefined' && navigator.share) {
      const file = new File([blob], 'blu-service-poster.png', { type: 'image/png' });
      try {
        if (!navigator.canShare || navigator.canShare({ files: [file] })) {
          await navigator.share({ title: headline, text: caption, files: [file] });
          return;
        }
      } catch {
        return;
      }
    }
    downloadPoster();
    window.open(`https://wa.me/?text=${encodeURIComponent(caption)}`, '_blank', 'noopener,noreferrer');
  }

  const aspectClass =
    aspect === '1:1' ? 'aspect-square max-w-[560px] mx-auto' : aspect === '4:5' ? 'aspect-[4/5] max-w-[460px] mx-auto' : 'aspect-[16/10]';

  return (
    <ToolShell
      title={tx('BLU Visual Studio')}
      subtitle={tx('Create downloadable Before & After proof-of-work cards and trade promo posters sized for WhatsApp, Facebook, and your BLU Portfolio.')}
      actions={
        myProfile ? (
          <button
            type="button"
            onClick={fillFromProfile}
            className="blu-btn-outline !py-1.5 !px-3.5 !text-xs"
          >
            <UserCheck className="h-3.5 w-3.5 text-blu-electric" />
            {tx('Fill from my BLU Profile')}
          </button>
        ) : undefined
      }
    >
      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setTab('compare')}
          className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
            tab === 'compare'
              ? 'bg-blu-charcoal text-white'
              : 'border border-blu-border bg-white text-blu-inkSecondary hover:border-blu-ink hover:text-blu-ink'
          }`}
        >
          <Layers className="h-3.5 w-3.5 text-blu-sky" aria-hidden="true" />
          {tx('Before & After Proof Card')}
        </button>
        <button
          type="button"
          onClick={() => setTab('poster')}
          className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
            tab === 'poster'
              ? 'bg-blu-charcoal text-white'
              : 'border border-blu-border bg-white text-blu-inkSecondary hover:border-blu-ink hover:text-blu-ink'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5 text-blu-electric" aria-hidden="true" />
          {tx('Service Promo Poster')}
        </button>
      </div>

      {tab === 'compare' ? (
        <div className="mt-5 grid gap-6 lg:grid-cols-12">
          {/* LEFT CONTROLS */}
          <div className="blu-card p-5 sm:p-6 space-y-5 lg:col-span-4 h-fit">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold text-blu-ink">{tx('1. Job Site Photos')}</h2>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={swapBeforeAfter}
                  className="inline-flex items-center gap-1 rounded-lg border border-blu-border bg-white px-2.5 py-1 text-[11px] font-semibold text-blu-ink hover:border-blu-electric"
                  title={tx('Swap Before and After photos')}
                >
                  <ArrowLeftRight className="h-3 w-3" aria-hidden="true" />
                  {tx('Swap')}
                </button>
                {(usingCustomBefore || usingCustomAfter) && (
                  <button
                    type="button"
                    onClick={resetSamples}
                    className="inline-flex items-center gap-1 rounded-lg border border-blu-border bg-white px-2 py-1 text-[11px] font-semibold text-blu-inkMuted hover:text-blu-ink"
                    aria-label={tx('Reset to sample preview')}
                  >
                    <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <label className="flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-blu-borderStrong bg-blu-warm/70 p-3.5 text-center transition-colors hover:border-blu-electric hover:bg-blu-ice">
                <Upload className="h-4 w-4 text-blu-ink" aria-hidden="true" />
                <span className="text-xs font-bold text-blu-ink">
                  {usingCustomBefore ? tx('Change Before') : tx('Upload Before')}
                </span>
                <span className="text-[10px] text-blu-inkMuted">
                  {usingCustomBefore ? tx('Photo ready') : tx('JPG, PNG, WebP')}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleUpload(e.target.files?.[0], 'before')}
                />
              </label>

              <label className="flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-blu-electric/45 bg-blu-ice/60 p-3.5 text-center transition-colors hover:border-blu-electric hover:bg-blu-ice">
                <Upload className="h-4 w-4 text-blu-electric" aria-hidden="true" />
                <span className="text-xs font-bold text-blu-ink">
                  {usingCustomAfter ? tx('Change After') : tx('Upload After')}
                </span>
                <span className="text-[10px] text-blu-inkMuted">
                  {usingCustomAfter ? tx('Photo ready') : tx('JPG, PNG, WebP')}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleUpload(e.target.files?.[0], 'after')}
                />
              </label>
            </div>

            {/* Layout Selector */}
            <div>
              <span className="text-xs font-bold text-blu-ink">{tx('2. Comparison Layout')}</span>
              <div className="mt-2 grid grid-cols-3 gap-1.5">
                {(
                  [
                    ['split', 'Split', MoveHorizontal],
                    ['side-by-side', 'Side by Side', Columns2],
                    ['top-bottom', 'Stacked', Rows2],
                  ] as const
                ).map(([id, label, Icon]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setLayout(id)}
                    className={`flex flex-col items-center justify-center gap-1 rounded-xl border py-2.5 text-[11px] font-semibold transition-colors ${
                      layout === id
                        ? 'border-blu-electric bg-blu-electric text-white'
                        : 'border-blu-border bg-white text-blu-inkSecondary hover:border-blu-ink'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    {tx(label)}
                  </button>
                ))}
              </div>
            </div>

            {/* Aspect Ratio Selector */}
            <div>
              <span className="text-xs font-bold text-blu-ink">{tx('3. Card Format')}</span>
              <div className="mt-2 grid grid-cols-3 gap-1.5">
                {(
                  [
                    ['16:10', '16:10 Wide'],
                    ['1:1', '1:1 Square'],
                    ['4:5', '4:5 Portrait'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setAspect(id)}
                    className={`rounded-xl border py-2 text-[11px] font-semibold transition-colors ${
                      aspect === id
                        ? 'border-blu-charcoal bg-blu-charcoal text-white'
                        : 'border-blu-border bg-white text-blu-inkSecondary hover:border-blu-ink'
                    }`}
                  >
                    {tx(label)}
                  </button>
                ))}
              </div>
            </div>

            {layout === 'split' && (
              <div>
                <div className="flex items-center justify-between">
                  <label htmlFor="studio-split-range" className="text-xs font-bold text-blu-ink">
                    {tx('Split Line Position')}
                  </label>
                  <span className="font-mono text-xs font-semibold text-blu-electric tabular-nums">
                    {splitPct}%
                  </span>
                </div>
                <input
                  id="studio-split-range"
                  type="range"
                  aria-label={tx('Before and after split slider position')}
                  min={4}
                  max={96}
                  value={splitPct}
                  onChange={(e) => setSplitPct(Number(e.target.value))}
                  className="mt-1.5 w-full accent-blu-electric"
                />
              </div>
            )}

            {/* Caption Footer Details */}
            <div className="border-t border-blu-border pt-4 space-y-3">
              <label className="flex cursor-pointer items-center justify-between gap-2 text-xs font-bold text-blu-ink">
                <span>{tx('Include Job Caption & BLU Footer')}</span>
                <input
                  type="checkbox"
                  checked={showFooterBar}
                  onChange={(e) => setShowFooterBar(e.target.checked)}
                  className="h-4 w-4 rounded accent-blu-electric"
                />
              </label>

              {showFooterBar && (
                <div className="space-y-2.5">
                  <div>
                    <label htmlFor="studio-job-title" className="text-[11px] font-semibold text-blu-inkMuted">
                      {tx('Job / Project Title')}
                    </label>
                    <input
                      id="studio-job-title"
                      value={jobTitle}
                      onChange={(e) => setJobTitle(e.target.value)}
                      placeholder={tx('e.g. 3-Phase DB Board Upgrade…')}
                      className="blu-input mt-1 !py-2 !text-xs"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label htmlFor="studio-worker" className="text-[11px] font-semibold text-blu-inkMuted">
                        {tx('Technician / Crew')}
                      </label>
                      <input
                        id="studio-worker"
                        value={compareWorker}
                        onChange={(e) => setCompareWorker(e.target.value)}
                        className="blu-input mt-1 !py-2 !text-xs"
                      />
                    </div>
                    <div>
                      <label htmlFor="studio-district" className="text-[11px] font-semibold text-blu-inkMuted">
                        {tx('District / Town')}
                      </label>
                      <input
                        id="studio-district"
                        value={jobDistrict}
                        onChange={(e) => setJobDistrict(e.target.value)}
                        className="blu-input mt-1 !py-2 !text-xs"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="studio-phone" className="text-[11px] font-semibold text-blu-inkMuted">
                      {tx('Phone / WhatsApp')}
                    </label>
                    <input
                      id="studio-phone"
                      type="tel"
                      value={comparePhone}
                      onChange={(e) => setComparePhone(e.target.value)}
                      className="blu-input mt-1 !py-2 !text-xs"
                    />
                  </div>
                </div>
              )}
            </div>

            {compareError && (
              <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700">
                {compareError}
              </p>
            )}
            {compareStatus && (
              <p aria-live="polite" className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-800">
                {compareStatus}
              </p>
            )}

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={exportingCompare || !beforeUrl || !afterUrl}
                onClick={() => downloadComparison('png')}
                className="blu-btn-primary !py-2.5 !text-xs"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                {exportingCompare ? tx('Saving…') : tx('Download PNG')}
              </button>
              <button
                type="button"
                disabled={exportingCompare || !beforeUrl || !afterUrl}
                onClick={shareComparisonWhatsApp}
                className="blu-btn-outline !py-2.5 !text-xs"
              >
                <MessageCircle className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                {tx('WhatsApp')}
              </button>
            </div>
            <button
              type="button"
              disabled={exportingCompare || !beforeUrl || !afterUrl}
              onClick={() => downloadComparison('jpeg')}
              className="w-full rounded-xl border border-blu-border bg-blu-warm/60 py-2 text-[11px] font-semibold text-blu-inkSecondary hover:border-blu-ink hover:text-blu-ink"
            >
              {tx('Download Lighter JPG (Best for WhatsApp Data)')}
            </button>
          </div>

          {/* RIGHT LIVE STAGE */}
          <div className="blu-card p-4 sm:p-5 lg:col-span-8 flex flex-col justify-between gap-4">
            {!usingCustomBefore && !usingCustomAfter && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-blu-borderStrong bg-blu-ice px-3.5 py-2 text-xs text-blu-ink">
                <span>
                  <strong className="font-semibold">{tx('Interactive Sample Preview:')}</strong>{' '}
                  {tx('Drag directly across the photo to test, or upload your real Before & After site photos.')}
                </span>
                <span className="font-mono text-[11px] font-semibold text-blu-electric">
                  {tx('Exports at 1280px HD')}
                </span>
              </div>
            )}

            <div className="w-full">
              <div className={`overflow-hidden rounded-2xl border border-blu-border bg-blu-charcoal ${aspectClass}`}>
                <div className="flex h-full w-full flex-col">
                  {/* Photo Area */}
                  <div
                    ref={compareStageRef}
                    onPointerDown={onStagePointerDown}
                    onPointerMove={onStagePointerMove}
                    onPointerUp={onStagePointerUp}
                    onPointerCancel={onStagePointerUp}
                    className={`relative flex-1 w-full overflow-hidden bg-blu-charcoal select-none ${
                      layout === 'split' ? 'cursor-ew-resize touch-none' : ''
                    }`}
                  >
                    {layout === 'side-by-side' ? (
                      <div className="grid h-full w-full grid-cols-2 gap-1 bg-white">
                        <div className="relative h-full w-full overflow-hidden bg-blu-charcoal">
                          {beforeUrl && (
                            <img src={beforeUrl} alt={tx('Before work')} className="h-full w-full object-cover" />
                          )}
                          <span className="pointer-events-none absolute left-3 top-3 rounded-lg bg-blu-charcoal/90 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
                            {tx('Before')}
                          </span>
                        </div>
                        <div className="relative h-full w-full overflow-hidden bg-blu-charcoal">
                          {afterUrl && (
                            <img src={afterUrl} alt={tx('After work')} className="h-full w-full object-cover" />
                          )}
                          <span className="pointer-events-none absolute left-3 top-3 rounded-lg bg-blu-electric px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
                            {tx('After')}
                          </span>
                        </div>
                      </div>
                    ) : layout === 'top-bottom' ? (
                      <div className="grid h-full w-full grid-rows-2 gap-1 bg-white">
                        <div className="relative h-full w-full overflow-hidden bg-blu-charcoal">
                          {beforeUrl && (
                            <img src={beforeUrl} alt={tx('Before work')} className="h-full w-full object-cover" />
                          )}
                          <span className="pointer-events-none absolute left-3 top-3 rounded-lg bg-blu-charcoal/90 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
                            {tx('Before')}
                          </span>
                        </div>
                        <div className="relative h-full w-full overflow-hidden bg-blu-charcoal">
                          {afterUrl && (
                            <img src={afterUrl} alt={tx('After work')} className="h-full w-full object-cover" />
                          )}
                          <span className="pointer-events-none absolute left-3 top-3 rounded-lg bg-blu-electric px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
                            {tx('After')}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <>
                        {afterUrl && (
                          <img
                            src={afterUrl}
                            alt={tx('After work')}
                            draggable={false}
                            className="pointer-events-none absolute inset-0 h-full w-full object-cover"
                          />
                        )}
                        <div
                          className="pointer-events-none absolute inset-0 overflow-hidden"
                          style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
                        >
                          {beforeUrl && (
                            <img
                              src={beforeUrl}
                              alt={tx('Before work')}
                              draggable={false}
                              className="h-full w-full object-cover"
                            />
                          )}
                        </div>
                        {/* Handle & vertical line — tracks pointer 1:1 with zero lag */}
                        <div
                          className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow"
                          style={{ left: `${splitPct}%` }}
                        >
                          <div className="absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-blu-electric bg-white text-blu-ink shadow-md">
                            <MoveHorizontal className="h-4 w-4" aria-hidden="true" />
                          </div>
                        </div>
                        <span className="pointer-events-none absolute left-3 top-3 rounded-lg bg-blu-charcoal/90 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
                          {tx('Before')}
                        </span>
                        <span className="pointer-events-none absolute right-3 top-3 rounded-lg bg-blu-electric px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
                          {tx('After')}
                        </span>
                      </>
                    )}
                  </div>

                  {/* Branded Caption Bar Preview */}
                  {showFooterBar && (
                    <div className="flex items-center justify-between gap-3 border-t-2 border-blu-electric bg-blu-charcoal px-4 py-3 text-white">
                      <div className="min-w-0">
                        <div className="truncate font-display text-sm font-bold text-white">
                          {jobTitle || tx('Completed Trade Project')}
                        </div>
                        <div className="truncate text-[11px] text-blu-darkSecondary">
                          {[compareWorker, jobDistrict, comparePhone].filter(Boolean).join(' · ')}
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        <div className="font-display text-xs font-extrabold tracking-wider text-blu-ice">
                          BLU
                        </div>
                        <div className="font-mono text-[10px] text-blu-sky">
                          {myProfile?.slug ? `blu.lk/in/${myProfile.slug}` : 'blu.lk'}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {layout === 'split' && (
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-blu-inkMuted">
                <span>{tx('Tip: Drag directly on the photo, or switch to “Side by Side” for WhatsApp Status.')}</span>
                <div className="flex gap-1.5">
                  {[25, 50, 75].map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setSplitPct(p)}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold tabular-nums ${
                        splitPct === p
                          ? 'bg-blu-charcoal text-white'
                          : 'border border-blu-border bg-white text-blu-inkSecondary hover:text-blu-ink'
                      }`}
                    >
                      {p}%
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* SERVICE PROMO POSTER TAB */
        <div className="mt-5 grid gap-6 lg:grid-cols-12">
          <div className="blu-card p-5 sm:p-6 space-y-4 lg:col-span-4 h-fit">
            <h2 className="font-display text-base font-bold text-blu-ink">{tx('Poster Details')}</h2>

            {/* Optional Job Photo Upload */}
            <div className="rounded-xl border border-blu-border bg-blu-warm/60 p-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-blu-ink">{tx('Job Photo (Optional)')}</span>
                {posterPhotoUrl && (
                  <button
                    type="button"
                    onClick={() => setPosterPhotoUrl('')}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-600 hover:underline"
                  >
                    <Trash2 className="h-3 w-3" aria-hidden="true" />
                    {tx('Remove')}
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <label className="flex-1 cursor-pointer inline-flex items-center justify-center gap-1.5 rounded-lg border border-blu-borderStrong bg-white px-3 py-2 text-xs font-semibold text-blu-ink hover:border-blu-electric">
                  <ImagePlus className="h-3.5 w-3.5 text-blu-electric" aria-hidden="true" />
                  {posterPhotoUrl ? tx('Replace Photo') : tx('Add Job Photo')}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleUpload(e.target.files?.[0], 'poster')}
                  />
                </label>
                {usingCustomAfter && afterUrl && (
                  <button
                    type="button"
                    onClick={() => setPosterPhotoUrl(afterUrl)}
                    className="rounded-lg border border-blu-border bg-white px-2.5 py-2 text-[11px] font-semibold text-blu-electric hover:border-blu-electric"
                  >
                    {tx('Use After Photo')}
                  </button>
                )}
              </div>
            </div>

            <div>
              <span className="text-xs font-bold text-blu-ink">{tx('Poster Size')}</span>
              <div className="mt-1.5 grid grid-cols-2 gap-2">
                {(
                  [
                    ['square', '1:1 Square (WhatsApp)'],
                    ['wide', '16:9 Banner'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setPosterFormat(id)}
                    className={`rounded-lg border py-2 text-xs font-semibold transition-colors ${
                      posterFormat === id
                        ? 'border-blu-charcoal bg-blu-charcoal text-white'
                        : 'border-blu-border bg-white text-blu-inkSecondary'
                    }`}
                  >
                    {tx(label)}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="poster-label" className="text-xs font-bold text-blu-ink">
                {tx('Business / Name Eyebrow')}
              </label>
              <input
                id="poster-label"
                value={workerLabel}
                onChange={(e) => setWorkerLabel(e.target.value)}
                className="blu-input mt-1 !py-2 !text-xs"
              />
            </div>
            <div>
              <label htmlFor="poster-headline" className="text-xs font-bold text-blu-ink">
                {tx('Service Headline')}
              </label>
              <input
                id="poster-headline"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                className="blu-input mt-1 !py-2 !text-xs"
              />
            </div>
            <div>
              <label htmlFor="poster-subline" className="text-xs font-bold text-blu-ink">
                {tx('Coverage & Details')}
              </label>
              <textarea
                id="poster-subline"
                rows={2}
                value={subline}
                onChange={(e) => setSubline(e.target.value)}
                className="blu-input mt-1 !py-2 !text-xs"
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label htmlFor="poster-price" className="text-xs font-bold text-blu-ink">
                  {tx('Starting Rate')}
                </label>
                <input
                  id="poster-price"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="blu-input mt-1 !py-2 !text-xs"
                />
              </div>
              <div>
                <label htmlFor="poster-phone" className="text-xs font-bold text-blu-ink">
                  {tx('Phone / WhatsApp')}
                </label>
                <input
                  id="poster-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="blu-input mt-1 !py-2 !text-xs"
                />
              </div>
            </div>

            <div>
              <span className="text-xs font-bold text-blu-ink">{tx('BLU Palette Theme')}</span>
              <div className="mt-1.5 flex gap-2">
                {(
                  [
                    ['#19345F', 'Deep Navy'],
                    ['#3268C6', 'BLU Royal'],
                    ['#FFFFFF', 'White'],
                  ] as const
                ).map(([hex, label]) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setPosterBg(hex)}
                    className={`flex-1 rounded-lg border py-2 text-xs font-bold transition-colors ${
                      posterBg === hex
                        ? 'border-blu-electric bg-blu-electric text-white'
                        : 'border-blu-border bg-white text-blu-ink'
                    }`}
                  >
                    {tx(label)}
                  </button>
                ))}
              </div>
            </div>

            {posterStatus && (
              <p aria-live="polite" className="rounded-xl border border-emerald-200 bg-emerald-50 p-2.5 text-xs font-semibold text-emerald-800">
                {posterStatus}
              </p>
            )}

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button type="button" onClick={downloadPoster} className="blu-btn-primary !py-2.5 !text-xs">
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                {tx('Download PNG')}
              </button>
              <button type="button" onClick={sharePosterWhatsApp} className="blu-btn-outline !py-2.5 !text-xs">
                <Share2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                {tx('Share')}
              </button>
            </div>
          </div>

          <div className="blu-card p-4 sm:p-6 lg:col-span-8 flex items-center justify-center bg-blu-iceSubtle">
            <canvas
              ref={canvasRef}
              width={1080}
              height={1080}
              className={`rounded-2xl border border-blu-border shadow-blu-soft ${
                posterFormat === 'square' ? 'w-full max-w-[560px]' : 'w-full'
              }`}
            />
          </div>
        </div>
      )}
    </ToolShell>
  );
}
