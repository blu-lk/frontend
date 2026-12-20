import QRCode from 'qrcode';
import { PDFDocument } from 'pdf-lib';
import { resolveMediaUrl } from '@/lib/api';
import type { BluCardPayload } from '@/types/pro';

export function buildVCardString(card: BluCardPayload): string {
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `FN:${card.name}`,
    `TITLE:${card.headline || card.primary_trade || 'Skilled Professional'}`,
    `ORG:Blu Verified Network`,
    `URL:${card.canonical_url}`,
  ];

  if (card.contact.phone) {
    lines.push(`TEL;TYPE=CELL:${card.contact.phone}`);
  } else if (card.contact.whatsapp) {
    lines.push(`TEL;TYPE=CELL:${card.contact.whatsapp}`);
  }

  if (card.contact.email) {
    lines.push(`EMAIL;TYPE=WORK:${card.contact.email}`);
  }

  if (card.district) {
    lines.push(`ADR;TYPE=WORK:;;;${card.district};;;Sri Lanka`);
  }

  const noteParts = [];
  if (card.primary_trade) noteParts.push(card.primary_trade);
  if (card.verification.identity_verified) noteParts.push('Blu Identity Verified');
  if (card.verification.qualification_verified) noteParts.push('Blu Qualification Verified');
  if (noteParts.length > 0) {
    lines.push(`NOTE:${noteParts.join(' | ')}`);
  }

  lines.push('END:VCARD');
  return lines.join('\r\n');
}

export function downloadVCard(card: BluCardPayload): void {
  const content = buildVCardString(card);
  const blob = new Blob([content], { type: 'text/vcard;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${card.slug}-blu-card.vcf`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1200);
}

export function buildWhatsAppShareUrl(card: BluCardPayload): string {
  const parts = [
    `${card.name}${card.primary_trade ? ` · ${card.primary_trade}` : ''}`,
    card.district ? `${card.district}, Sri Lanka` : null,
    `View my verified Blu profile & work portfolio: ${card.canonical_url}`,
  ].filter(Boolean);
  return `https://wa.me/?text=${encodeURIComponent(parts.join('\n'))}`;
}

export async function generateQrDataUrl(text: string, width = 512): Promise<string> {
  return QRCode.toDataURL(text, {
    width,
    margin: 1,
    errorCorrectionLevel: 'M',
    color: { dark: '#111318', light: '#FFFFFF' },
  });
}

export async function downloadQrPng(text: string, slug: string): Promise<void> {
  const dataUrl = await generateQrDataUrl(text, 1024);
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = `${slug}-blu-qr.png`;
  a.click();
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function toCanvasSafeImageUrl(rawUrl?: string | null): string | null {
  const resolved = resolveMediaUrl(rawUrl);
  if (!resolved) return null;
  if (resolved.startsWith('/') || resolved.startsWith('data:') || resolved.startsWith('blob:')) {
    return resolved;
  }
  if (typeof window !== 'undefined') {
    try {
      const parsed = new URL(resolved);
      if (parsed.origin === window.location.origin) {
        return resolved;
      }
      return `/api/media?url=${encodeURIComponent(resolved)}`;
    } catch {
      return null;
    }
  }
  return resolved;
}

function drawRoundedRectPath(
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

function drawCircularCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  cx: number,
  cy: number,
  radius: number,
  ringColor: string
) {
  const size = radius * 2;
  const natW = img.naturalWidth || img.width || size;
  const natH = img.naturalHeight || img.height || size;
  const scale = Math.max(size / natW, size / natH);
  const drawW = natW * scale;
  const drawH = natH * scale;
  const dx = cx - drawW / 2;
  const dy = cy - drawH / 2;

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();
  ctx.drawImage(img, dx, dy, drawW, drawH);
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.lineWidth = 4;
  ctx.strokeStyle = ringColor;
  ctx.stroke();
  ctx.restore();
}

function truncateToWidth(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let trimmed = text;
  while (trimmed.length > 1 && ctx.measureText(`${trimmed}...`).width > maxWidth) {
    trimmed = trimmed.slice(0, -1);
  }
  return `${trimmed.trimEnd()}...`;
}

/**
 * Renders a 300-DPI business card (3.5" x 2" = 1050x600px) with the professional's
 * portrait, Blu brand mark, verification status, contacts, and scannable QR code.
 */
export async function renderBluCardCanvas(card: BluCardPayload): Promise<HTMLCanvasElement> {
  const W = 1050;
  const H = 600;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D unavailable.');

  const theme = card.card_theme || 'graphite';
  const isDark = theme === 'graphite' || theme === 'cobalt';
  const bg = theme === 'cobalt' ? '#0044CC' : theme === 'alabaster' ? '#F7F6F2' : '#111318';
  const ink = isDark ? '#FFFFFF' : '#111318';
  const muted = isDark ? '#B7C0CE' : '#525866';
  const accent = theme === 'cobalt' ? '#93C5FD' : '#0055FF';
  const ringColor = isDark ? 'rgba(255,255,255,0.28)' : 'rgba(17,19,24,0.14)';
  const dividerColor = isDark ? 'rgba(255,255,255,0.12)' : 'rgba(17,19,24,0.1)';

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Top precision accent bar
  ctx.fillStyle = theme === 'cobalt' ? '#FFFFFF' : '#0055FF';
  ctx.fillRect(0, 0, W, 14);

  const fontStack = '"Manrope", "Inter", "Noto Sans Sinhala", "Noto Sans Tamil", sans-serif';

  // Load assets in parallel (avatar via same-origin media proxy, Blu mark, QR code)
  const avatarSrc = toCanvasSafeImageUrl(card.avatar_url);
  const [avatarImg, logoImg, qrImg] = await Promise.all([
    avatarSrc ? loadImage(avatarSrc).catch(() => null) : Promise.resolve(null),
    loadImage('/images/blu-logo.png').catch(() => null),
    generateQrDataUrl(card.canonical_url, 440).then(loadImage),
  ]);

  // Top brand header
  ctx.fillStyle = accent;
  ctx.font = `700 20px ${fontStack}`;
  ctx.fillText('BLU PROFESSIONAL CARD', 64, 72);

  if (logoImg) {
    ctx.drawImage(logoImg, W - 118, 38, 54, 54);
  }

  // Circular portrait (or monogram fallback)
  const avatarRadius = 62;
  const avatarCx = 64 + avatarRadius;
  const avatarCy = 182;

  if (avatarImg) {
    drawCircularCoverImage(ctx, avatarImg, avatarCx, avatarCy, avatarRadius, ringColor);
  } else {
    ctx.save();
    ctx.beginPath();
    ctx.arc(avatarCx, avatarCy, avatarRadius, 0, Math.PI * 2);
    ctx.fillStyle = '#0055FF';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = ringColor;
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `800 44px ${fontStack}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(card.name.slice(0, 2).toUpperCase(), avatarCx, avatarCy + 2);
    ctx.restore();
  }

  // Name, headline & meta beside avatar
  const textX = 216;
  const headerMaxWidth = W - textX - 138;

  ctx.fillStyle = ink;
  ctx.font = `800 44px ${fontStack}`;
  ctx.fillText(truncateToWidth(ctx, card.name, headerMaxWidth), textX, 158);

  ctx.fillStyle = muted;
  ctx.font = `600 24px ${fontStack}`;
  const subtitle = card.headline || card.primary_trade || 'Skilled Professional';
  ctx.fillText(truncateToWidth(ctx, subtitle, headerMaxWidth), textX, 198);

  const meta = [
    card.primary_trade,
    card.district ? `${card.district}, Sri Lanka` : null,
    card.years_experience > 0 ? `${card.years_experience} yrs exp` : null,
  ]
    .filter(Boolean)
    .join('  ·  ');
  ctx.font = `500 20px ${fontStack}`;
  ctx.fillText(truncateToWidth(ctx, meta, headerMaxWidth + 48), textX, 236);

  // Verification / status badges
  let badgeX = 64;
  const badges: string[] = [];
  if (card.verification.identity_verified) badges.push('Identity Verified');
  if (card.verification.qualification_verified) badges.push('Qualification Verified');
  if (card.verification.trade_verified) badges.push('Trade Verified');
  if (card.open_to_work && badges.length < 3) badges.push('Open to Work');
  if (badges.length === 0) badges.push('Blu Professional Profile');

  ctx.font = `700 19px ${fontStack}`;
  for (const label of badges.slice(0, 3)) {
    const tw = ctx.measureText(label).width + 34;
    drawRoundedRectPath(ctx, badgeX, 276, tw, 40, 20);
    ctx.fillStyle = isDark ? 'rgba(255,255,255,0.12)' : '#FFFFFF';
    ctx.fill();
    if (!isDark) {
      ctx.strokeStyle = 'rgba(17,19,24,0.1)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    ctx.fillStyle =
      label === 'Open to Work'
        ? isDark
          ? '#6EE7B7'
          : '#047857'
        : isDark
          ? '#93C5FD'
          : '#0055FF';
    ctx.fillText(label, badgeX + 17, 303);
    badgeX += tw + 12;
  }

  // Subtle horizontal divider above contact & QR row
  ctx.fillStyle = dividerColor;
  ctx.fillRect(64, 344, W - 396, 1.5);

  // Permitted contacts
  const contactMaxWidth = W - 404;
  ctx.fillStyle = ink;
  ctx.font = `600 22px ${fontStack}`;
  let contactY = 394;
  if (card.contact.whatsapp) {
    ctx.fillText(truncateToWidth(ctx, `WhatsApp: ${card.contact.whatsapp}`, contactMaxWidth), 64, contactY);
    contactY += 38;
  } else if (card.contact.phone) {
    ctx.fillText(truncateToWidth(ctx, `Phone: ${card.contact.phone}`, contactMaxWidth), 64, contactY);
    contactY += 38;
  }
  if (card.contact.email) {
    ctx.fillText(truncateToWidth(ctx, `Email: ${card.contact.email}`, contactMaxWidth), 64, contactY);
    contactY += 38;
  }

  // Canonical URL footer
  ctx.fillStyle = muted;
  ctx.font = `600 21px ${fontStack}`;
  ctx.fillText(
    truncateToWidth(ctx, card.canonical_url.replace(/^https?:\/\//, ''), contactMaxWidth),
    64,
    542
  );

  // Embedded crisp QR code box on right
  const qrCardX = W - 304;
  const qrCardY = H - 318;
  drawRoundedRectPath(ctx, qrCardX, qrCardY, 240, 240, 22);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.drawImage(qrImg, qrCardX + 16, qrCardY + 16, 208, 208);

  ctx.fillStyle = muted;
  ctx.font = `700 16px ${fontStack}`;
  ctx.textAlign = 'center';
  ctx.fillText('SCAN FOR PORTFOLIO', qrCardX + 120, H - 46);
  ctx.textAlign = 'left';

  return canvas;
}

export async function downloadBluCardPng(card: BluCardPayload): Promise<void> {
  const canvas = await renderBluCardCanvas(card);
  const dataUrl = canvas.toDataURL('image/png');
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = `${card.slug}-blu-card.png`;
  a.click();
}

export async function downloadBluCardPdf(card: BluCardPayload): Promise<void> {
  const canvas = await renderBluCardCanvas(card);
  const pngBytes = await fetch(canvas.toDataURL('image/png')).then((r) => r.arrayBuffer());
  const pdfDoc = await PDFDocument.create();
  // Exact standard business card size in PDF points: 3.5in x 2in = 252pt x 144pt
  const page = pdfDoc.addPage([252, 144]);
  const pngImage = await pdfDoc.embedPng(pngBytes);
  page.drawImage(pngImage, { x: 0, y: 0, width: 252, height: 144 });

  const bytes = await pdfDoc.save();
  const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${card.slug}-blu-card.pdf`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
