import { PDFDocument } from 'pdf-lib';
import { generateQrDataUrl } from './blu-card';
import type { ProfessionalProfileDetail } from '@/types/pro';

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 8
): string[] {
  const words = text.replace(/\s+/g, ' ').trim().split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (ctx.measureText(next).width <= maxWidth) {
      current = next;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length >= maxLines) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

/**
 * Generates a print-ready A4 PDF CV & Portfolio summary directly from a saved
 * Blu Professional Profile. Uses high-DPI browser Canvas shaping so English,
 * Sinhala (සිංහල), and Tamil (தமிழ்) render cleanly without broken glyphs.
 */
export async function downloadProfessionalCvPdf(
  profile: ProfessionalProfileDetail,
  permittedContact?: { phone?: string | null; whatsapp?: string | null; email?: string | null }
): Promise<void> {
  if (typeof document !== 'undefined' && document.fonts) {
    try {
      await document.fonts.ready;
    } catch {
      // proceed with available fonts
    }
  }

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://blu.lk').replace(/\/$/, '');
  const canonicalUrl = `${siteUrl}/in/${profile.slug}`;
  const fontStack = '"Inter", "Manrope", "Noto Sans Sinhala", "Noto Sans Tamil", sans-serif';
  const displayFont = '"Manrope", "Inter", "Noto Sans Sinhala", "Noto Sans Tamil", sans-serif';

  // High-DPI A4 page canvas (1240 x 1754 px @ 150 DPI)
  const W = 1240;
  const H = 1754;
  const M = 74;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D unavailable.');

  // Background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, W, H);

  // Header Deep Navy Band (#19345F)
  ctx.fillStyle = '#19345F';
  ctx.fillRect(0, 0, W, 250);
  ctx.fillStyle = '#3268C6';
  ctx.fillRect(0, 0, W, 10);

  // QR Code on top right of header
  const qrDataUrl = await generateQrDataUrl(canonicalUrl, 300);
  const qrImg = await loadImage(qrDataUrl);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(W - M - 156, 46, 156, 156);
  ctx.drawImage(qrImg, W - M - 146, 56, 136, 136);

  ctx.fillStyle = '#8CB7EE';
  ctx.font = `700 18px ${displayFont}`;
  ctx.fillText('BLU PROFESSIONAL CV & PORTFOLIO', M, 66);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 48px ${displayFont}`;
  ctx.fillText(profile.name.slice(0, 34), M, 128);

  ctx.fillStyle = '#DAEAFE';
  ctx.font = `500 24px ${fontStack}`;
  ctx.fillText((profile.headline || profile.primary_category?.name || 'Skilled Professional').slice(0, 62), M, 168);

  const metaLine = [
    profile.primary_category?.name,
    profile.district ? `${profile.district}, Sri Lanka` : null,
    profile.years_experience > 0 ? `${profile.years_experience} years experience` : null,
    profile.open_to_work ? 'Open to work' : null,
  ]
    .filter(Boolean)
    .join('  ·  ');
  ctx.fillStyle = '#B7CFF0';
  ctx.font = `500 19px ${fontStack}`;
  ctx.fillText(metaLine.slice(0, 82), M, 208);

  // Verification & Contact Strip (Light Ice #EDF3FF)
  let y = 290;
  ctx.fillStyle = '#EDF3FF';
  ctx.fillRect(M, y - 24, W - M * 2, 74);
  ctx.strokeStyle = '#D4E2F7';
  ctx.lineWidth = 2;
  ctx.strokeRect(M, y - 24, W - M * 2, 74);

  const verifiedLabels: string[] = [];
  if (profile.verification.identity_verified) verifiedLabels.push('Identity Verified (BLU)');
  if (profile.verification.trade_verified) verifiedLabels.push('Trade Verified (BLU)');
  if (profile.verification.qualification_verified) verifiedLabels.push('Qualification Verified (BLU)');

  ctx.fillStyle = verifiedLabels.length > 0 ? '#3268C6' : '#4A5D7A';
  ctx.font = `700 18px ${displayFont}`;
  ctx.fillText(
    verifiedLabels.length > 0
      ? `VERIFIED CREDENTIALS: ${verifiedLabels.join('  |  ')}`
      : 'CREDENTIAL STATUS: SELF-DECLARED PROFILE (PENDING VERIFICATION)',
    M + 20,
    y + 4
  );

  const contactParts: string[] = [canonicalUrl.replace(/^https?:\/\//, '')];
  const phoneVal = permittedContact?.phone ?? (profile.contact_preferences?.show_phone ? profile.phone : null);
  const waVal = permittedContact?.whatsapp ?? (profile.contact_preferences?.show_whatsapp ? profile.whatsapp_number || profile.phone : null);
  const emailVal = permittedContact?.email ?? (profile.contact_preferences?.show_email ? profile.email : null);
  if (waVal) contactParts.push(`WhatsApp: ${waVal}`);
  else if (phoneVal) contactParts.push(`Phone: ${phoneVal}`);
  if (emailVal) contactParts.push(`Email: ${emailVal}`);

  ctx.fillStyle = '#1A335D';
  ctx.font = `500 18px ${fontStack}`;
  ctx.fillText(contactParts.join('   ·   ').slice(0, 96), M + 20, y + 34);

  y += 90;

  const drawSectionTitle = (title: string) => {
    ctx.fillStyle = '#3268C6';
    ctx.font = `700 17px ${displayFont}`;
    ctx.fillText(title.toUpperCase(), M, y);
    ctx.fillStyle = '#D4E2F7';
    ctx.fillRect(M, y + 10, W - M * 2, 2);
    y += 38;
  };

  // Summary / Bio
  if (profile.bio) {
    drawSectionTitle('Professional Summary');
    ctx.fillStyle = '#374151';
    ctx.font = `400 20px ${fontStack}`;
    const bioLines = wrapText(ctx, profile.bio, W - M * 2, 5);
    for (const line of bioLines) {
      ctx.fillText(line, M, y);
      y += 28;
    }
    y += 20;
  }

  // Skills & Languages
  if (profile.skills.length > 0 || profile.languages.length > 0) {
    drawSectionTitle('Core Skills & Languages');
    if (profile.skills.length > 0) {
      ctx.fillStyle = '#1A335D';
      ctx.font = `600 19px ${fontStack}`;
      const skillText = profile.skills.map((s) => s.name).join('   ·   ');
      for (const line of wrapText(ctx, skillText, W - M * 2, 3)) {
        ctx.fillText(line, M, y);
        y += 27;
      }
    }
    if (profile.languages.length > 0) {
      ctx.fillStyle = '#4A5D7A';
      ctx.font = `500 18px ${fontStack}`;
      ctx.fillText(`Languages: ${profile.languages.join(', ')}`, M, y + 4);
      y += 32;
    }
    y += 14;
  }

  // Work Experience
  if (profile.experiences.length > 0 && y < H - 360) {
    drawSectionTitle('Work Experience');
    for (const exp of profile.experiences.slice(0, 4)) {
      if (y > H - 260) break;
      const dates = [
        exp.start_date ? exp.start_date.slice(0, 7) : '',
        exp.is_current ? 'Present' : exp.end_date ? exp.end_date.slice(0, 7) : '',
      ]
        .filter(Boolean)
        .join(' to ');

      ctx.fillStyle = '#1A335D';
      ctx.font = `700 21px ${displayFont}`;
      ctx.fillText(`${exp.job_title}  -  ${exp.company_name}`, M, y);

      if (dates) {
        ctx.fillStyle = '#4A5D7A';
        ctx.font = `600 17px ${fontStack}`;
        const dw = ctx.measureText(dates).width;
        ctx.fillText(dates, W - M - dw, y);
      }
      y += 26;

      if (exp.summary) {
        ctx.fillStyle = '#4B5563';
        ctx.font = `400 18px ${fontStack}`;
        for (const line of wrapText(ctx, exp.summary, W - M * 2, 2)) {
          ctx.fillText(line, M, y);
          y += 24;
        }
      }
      y += 14;
    }
    y += 10;
  }

  // Qualifications & Education (distinguishing Verified vs Self-Declared)
  if ((profile.qualifications.length > 0 || profile.educations.length > 0) && y < H - 280) {
    drawSectionTitle('Qualifications, NVQ & Education');
    for (const q of profile.qualifications.slice(0, 5)) {
      if (y > H - 200) break;
      const statusTag = q.verification_status === 'verified' ? '[BLU VERIFIED]' : '[SELF-DECLARED]';
      const nvq = q.nvq_level ? ` (${q.nvq_level})` : '';
      ctx.fillStyle = '#1A335D';
      ctx.font = `700 19px ${fontStack}`;
      ctx.fillText(`${q.title}${nvq}  ·  ${q.issuer}`, M, y);

      ctx.fillStyle = q.verification_status === 'verified' ? '#3268C6' : '#5A6D8A';
      ctx.font = `700 16px ${displayFont}`;
      const sw = ctx.measureText(statusTag).width;
      ctx.fillText(statusTag, W - M - sw, y);
      y += 28;
    }
    for (const edu of profile.educations.slice(0, 3)) {
      if (y > H - 180) break;
      const yrs = [edu.start_year, edu.is_current ? 'Present' : edu.end_year].filter(Boolean).join('-');
      ctx.fillStyle = '#374151';
      ctx.font = `500 19px ${fontStack}`;
      ctx.fillText(`${edu.program_title}  ·  ${edu.institution}${yrs ? ` (${yrs})` : ''}`, M, y);
      y += 27;
    }
    y += 16;
  }

  // Portfolio Highlights
  if (profile.projects.length > 0 && y < H - 200) {
    drawSectionTitle('Selected Completed Work & Portfolio');
    for (const proj of profile.projects.slice(0, 4)) {
      if (y > H - 120) break;
      ctx.fillStyle = '#1A335D';
      ctx.font = `700 19px ${displayFont}`;
      const metaP = [proj.district, proj.completed_year].filter(Boolean).join(' · ');
      ctx.fillText(`${proj.title}${metaP ? ` (${metaP})` : ''}`, M, y);
      y += 24;
      if (proj.description) {
        ctx.fillStyle = '#4A5D7A';
        ctx.font = `400 17px ${fontStack}`;
        for (const line of wrapText(ctx, proj.description, W - M * 2, 2)) {
          ctx.fillText(line, M, y);
          y += 22;
        }
      }
      y += 10;
    }
  }

  // Disclaimer & Footer
  ctx.fillStyle = '#D4E2F7';
  ctx.fillRect(M, H - 82, W - M * 2, 1.5);
  ctx.fillStyle = '#5A6D8A';
  ctx.font = `400 15px ${fontStack}`;
  ctx.fillText(
    'Generated from live Blu Professional Profile. Identity verification confirms document review by Blu and does not guarantee workmanship.',
    M,
    H - 54
  );
  ctx.fillText(`Verify online: ${canonicalUrl}`, M, H - 30);

  const pngBytes = await fetch(canvas.toDataURL('image/png')).then((r) => r.arrayBuffer());
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595.28, 841.89]); // Standard A4 in PDF points
  const pngImage = await pdfDoc.embedPng(pngBytes);
  page.drawImage(pngImage, { x: 0, y: 0, width: 595.28, height: 841.89 });

  const bytes = await pdfDoc.save();
  const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${profile.slug}-blu-cv.pdf`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

/**
 * Downscales large camera photos on budget Android phones prior to upload so payloads
 * remain fast over mobile data and safely below serverless limits before Laravel GD sanitization.
 */
export async function compressImageForUpload(file: File, maxEdge = 1600): Promise<File> {
  if (!file.type.startsWith('image/') || file.size < 350 * 1024) {
    return file;
  }

  const bitmapUrl = URL.createObjectURL(file);
  try {
    const img = await loadImage(bitmapUrl);
    const scale = Math.min(1, maxEdge / Math.max(img.width, img.height));
    const w = Math.max(1, Math.round(img.width * scale));
    const h = Math.max(1, Math.round(img.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;
    ctx.drawImage(img, 0, 0, w, h);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', 0.84)
    );
    if (!blob || blob.size >= file.size) return file;
    const safeName = file.name.replace(/\.[^.]+$/, '') + '.jpg';
    return new File([blob], safeName, { type: 'image/jpeg' });
  } catch {
    return file;
  } finally {
    URL.revokeObjectURL(bitmapUrl);
  }
}

// The website's host refuses requests over about 4.5 MB.
const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

/** Shrinks a photo only when it is too big to upload. Returns null when it is still too big. */
export async function fitUploadLimit(file: File): Promise<File | null> {
  if (file.size <= MAX_UPLOAD_BYTES) return file;
  const smaller = await compressImageForUpload(file, 2200);
  return smaller.size <= MAX_UPLOAD_BYTES ? smaller : null;
}
