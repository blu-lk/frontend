import QRCode from 'qrcode';
import { PDFDocument } from 'pdf-lib';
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

/**
 * Renders a 300-DPI business card (3.5" x 2" = 1050x600px) using browser font shaping
 * (full English, Sinhala, and Tamil glyph support) and exports a crisp printable PDF.
 */
export async function downloadBluCardPdf(card: BluCardPayload): Promise<void> {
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

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Top precision bar
  ctx.fillStyle = theme === 'cobalt' ? '#FFFFFF' : '#0055FF';
  ctx.fillRect(0, 0, W, 14);

  const fontStack = '"Manrope", "Inter", "Noto Sans Sinhala", "Noto Sans Tamil", sans-serif';

  // Brand mark label
  ctx.fillStyle = accent;
  ctx.font = `700 22px ${fontStack}`;
  ctx.fillText('BLU PROFESSIONAL CARD', 64, 82);

  // Name
  ctx.fillStyle = ink;
  ctx.font = `800 50px ${fontStack}`;
  ctx.fillText(card.name.slice(0, 28), 64, 168);

  // Headline & trade
  ctx.fillStyle = muted;
  ctx.font = `600 26px ${fontStack}`;
  const subtitle = (card.headline || card.primary_trade || 'Skilled Professional').slice(0, 46);
  ctx.fillText(subtitle, 64, 214);

  // Location & experience
  const meta = [
    card.primary_trade,
    card.district ? `${card.district}, Sri Lanka` : null,
    card.years_experience > 0 ? `${card.years_experience} yrs exp` : null,
  ]
    .filter(Boolean)
    .join('  ·  ');
  ctx.font = `500 22px ${fontStack}`;
  ctx.fillText(meta.slice(0, 58), 64, 260);

  // Verification badges
  let badgeX = 64;
  const badges: string[] = [];
  if (card.verification.identity_verified) badges.push('Identity Verified');
  if (card.verification.qualification_verified) badges.push('Qualification Verified');
  if (card.verification.trade_verified) badges.push('Trade Verified');
  if (badges.length === 0) badges.push('Blu Professional Profile');

  ctx.font = `700 20px ${fontStack}`;
  for (const label of badges.slice(0, 3)) {
    const tw = ctx.measureText(label).width + 32;
    ctx.fillStyle = isDark ? 'rgba(255,255,255,0.12)' : '#FFFFFF';
    ctx.fillRect(badgeX, 294, tw, 40);
    ctx.fillStyle = isDark ? '#93C5FD' : '#0055FF';
    ctx.fillText(label, badgeX + 16, 321);
    badgeX += tw + 14;
  }

  // Permitted contacts
  ctx.fillStyle = ink;
  ctx.font = `600 22px ${fontStack}`;
  let contactY = 410;
  if (card.contact.whatsapp) {
    ctx.fillText(`WhatsApp: ${card.contact.whatsapp}`, 64, contactY);
    contactY += 36;
  } else if (card.contact.phone) {
    ctx.fillText(`Phone: ${card.contact.phone}`, 64, contactY);
    contactY += 36;
  }
  if (card.contact.email) {
    ctx.fillText(`Email: ${card.contact.email}`, 64, contactY);
    contactY += 36;
  }

  // Canonical URL footer
  ctx.fillStyle = muted;
  ctx.font = `600 21px ${fontStack}`;
  ctx.fillText(card.canonical_url.replace(/^https?:\/\//, ''), 64, 540);

  // Embedded crisp QR code box on right
  const qrDataUrl = await generateQrDataUrl(card.canonical_url, 400);
  const qrImg = await loadImage(qrDataUrl);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(W - 310, H - 320, 248, 248);
  ctx.drawImage(qrImg, W - 294, H - 304, 216, 216);

  ctx.fillStyle = muted;
  ctx.font = `600 17px ${fontStack}`;
  ctx.fillText('SCAN FOR PORTFOLIO', W - 284, H - 44);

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
