'use client';

import { useEffect, useState } from 'react';
import { useT } from '@/lib/i18n';
import QRCode from 'qrcode';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import {
  Camera,
  Download,
  FileDown,
  Globe,
  Image as ImageIcon,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Trash2,
} from 'lucide-react';
import { ToolShell } from '@/components/tools/ToolShell';
import { BluLogo } from '@/components/brand/BluLogo';

type CardTheme = 'navy' | 'electric' | 'white';

function sanitizePdfText(str: string): string {
  return str.replace(/[^\x20-\x7E\xA0-\xFF]/g, ' ').replace(/\s+/g, ' ').trim();
}

function wrapLines(text: string, maxChars: number): string[] {
  const words = sanitizePdfText(text).split(' ').filter(Boolean);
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

/** Center-crops any uploaded photo into a crisp 320x320 rounded-friendly PNG data URL locally. */
function cropSquarePortrait(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read photo'));
    reader.onload = () => {
      const img = new window.Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const size = 320;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas unavailable'));
          return;
        }
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = Math.max(0, (img.height - minSide) * 0.25);
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        resolve(canvas.toDataURL('image/png'));
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

export default function BusinessCardToolPage() {
  const tx = useT();
  const [name, setName] = useState('Kasun Perera');
  const [title, setTitle] = useState('Master HVAC & Electrical Technician');
  const [company, setCompany] = useState('Colombo CoolCare Services');
  const [city, setCity] = useState('Colombo, Sri Lanka');
  const [phone, setPhone] = useState('+94 77 123 4567');
  const [whatsapp, setWhatsapp] = useState('94771234567');
  const [email, setEmail] = useState('kasun@coolcare.lk');
  const [website, setWebsite] = useState('https://blu.lk');
  const [tagline, setTagline] = useState('AC servicing, inverter repairs & electrical diagnostics.');
  const [theme, setTheme] = useState<CardTheme>('navy');
  const [photoDataUrl, setPhotoDataUrl] = useState<string>('');
  const [photoError, setPhotoError] = useState('');
  const [qrUrl, setQrUrl] = useState('');
  const [exportingPdf, setExportingPdf] = useState(false);
  const [exportingPng, setExportingPng] = useState(false);

  const vcard = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `FN:${name}`,
    `ORG:${company}`,
    `TITLE:${title}`,
    `TEL;TYPE=CELL:${phone}`,
    `EMAIL:${email}`,
    `URL:${website}`,
    `ADR;TYPE=WORK:;;${city};;;;`,
    `NOTE:${tagline}`,
    'END:VCARD',
  ].join('\r\n');

  useEffect(() => {
    QRCode.toDataURL(vcard, {
      width: 320,
      margin: 1,
      color: { dark: '#19345F', light: '#FFFFFF' },
    })
      .then(setQrUrl)
      .catch(() => setQrUrl(''));
  }, [vcard]);

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setPhotoError('');
    if (!file.type.startsWith('image/')) {
      setPhotoError(tx('Please pick a JPG, PNG, or WebP photo.'));
      return;
    }
    try {
      const cropped = await cropSquarePortrait(file);
      setPhotoDataUrl(cropped);
    } catch {
      setPhotoError(tx('Could not process this image. Try another photo.'));
    }
  }

  function downloadVcf() {
    const blob = new Blob([vcard], { type: 'text/vcard;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'blu-card'}.vcf`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function downloadCardPng() {
    setExportingPng(true);
    try {
      const W = 1380;
      const H = 816;
      const canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const bg = theme === 'electric' ? '#3268C6' : theme === 'navy' ? '#19345F' : '#FFFFFF';
      const ink = theme === 'white' ? '#1A335D' : '#FFFFFF';
      const muted = theme === 'white' ? '#4A5D7A' : '#B7CFF0';
      const accent = theme === 'electric' ? '#DAEAFE' : '#3268C6';
      const divider = theme === 'white' ? '#D4E2F7' : 'rgba(218,234,254,0.22)';

      // Card surface
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = accent;
      ctx.fillRect(0, 0, W, 16);

      if (theme === 'white') {
        ctx.strokeStyle = '#D4E2F7';
        ctx.lineWidth = 4;
        ctx.strokeRect(2, 2, W - 4, H - 4);
      }

      // Company header
      ctx.fillStyle = muted;
      ctx.font = '700 26px "Plus Jakarta Sans", Inter, sans-serif';
      ctx.fillText((company || 'BLU VERIFIED PRO').toUpperCase().slice(0, 38), 90, 96);

      // Optional portrait photo
      let textLeft = 90;
      if (photoDataUrl) {
        try {
          const portraitImg = await loadImage(photoDataUrl);
          const px = 90;
          const py = 136;
          const pSize = 156;
          ctx.save();
          ctx.beginPath();
          ctx.arc(px + pSize / 2, py + pSize / 2, pSize / 2, 0, Math.PI * 2);
          ctx.closePath();
          ctx.clip();
          ctx.drawImage(portraitImg, px, py, pSize, pSize);
          ctx.restore();
          ctx.strokeStyle = theme === 'white' ? '#D4E2F7' : 'rgba(255,255,255,0.4)';
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.arc(px + pSize / 2, py + pSize / 2, pSize / 2, 0, Math.PI * 2);
          ctx.stroke();
          textLeft = px + pSize + 36;
        } catch {
          textLeft = 90;
        }
      }

      // Name & Title
      ctx.fillStyle = ink;
      ctx.font = '800 56px "Plus Jakarta Sans", Inter, sans-serif';
      ctx.fillText((name || 'Your Name').slice(0, 26), textLeft, 206);

      ctx.fillStyle = muted;
      ctx.font = '600 30px Inter, sans-serif';
      ctx.fillText((title || '').slice(0, 42), textLeft, 256);

      // Tagline
      const tagLines = wrapLines(tagline, photoDataUrl ? 34 : 44).slice(0, 2);
      ctx.font = '400 26px Inter, sans-serif';
      tagLines.forEach((line, idx) => {
        ctx.fillText(line, textLeft, 308 + idx * 36);
      });

      // Divider
      ctx.fillStyle = divider;
      ctx.fillRect(90, 444, W - 490, 2);

      // Contact rows
      const contacts = [
        phone ? `Tel: ${phone}` : '',
        email ? `Email: ${email}` : '',
        city ? `Area: ${city}` : '',
        website ? `Web: ${website}` : '',
      ].filter(Boolean);

      ctx.fillStyle = ink;
      ctx.font = '500 28px Inter, sans-serif';
      contacts.forEach((line, idx) => {
        ctx.fillText(line.slice(0, 46), 90, 506 + idx * 54);
      });

      // QR Code on right
      if (qrUrl) {
        const qrImg = await loadImage(qrUrl);
        const qrBox = 280;
        const qrX = W - qrBox - 86;
        const qrY = Math.round((H - qrBox) / 2) - 10;

        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.roundRect(qrX - 18, qrY - 18, qrBox + 36, qrBox + 36, 24);
        ctx.fill();
        ctx.drawImage(qrImg, qrX, qrY, qrBox, qrBox);

        ctx.fillStyle = muted;
        ctx.font = '700 22px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('SCAN CONTACT', qrX + qrBox / 2, qrY + qrBox + 58);
        ctx.textAlign = 'left';
      }

      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'blu'}-business-card.png`;
      a.click();
    } finally {
      setExportingPng(false);
    }
  }

  async function downloadCardPdf() {
    setExportingPdf(true);
    try {
      const pdfDoc = await PDFDocument.create();
      const W = 460;
      const H = 272;
      const page = pdfDoc.addPage([W, H]);

      const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
      const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);

      const bgColor =
        theme === 'electric'
          ? rgb(50 / 255, 104 / 255, 198 / 255)
          : theme === 'navy'
            ? rgb(25 / 255, 52 / 255, 95 / 255)
            : rgb(1, 1, 1);

      const textPrimary = theme === 'white' ? rgb(26 / 255, 51 / 255, 93 / 255) : rgb(1, 1, 1);
      const textMuted =
        theme === 'white'
          ? rgb(74 / 255, 93 / 255, 122 / 255)
          : rgb(183 / 255, 207 / 255, 240 / 255);
      const accentColor =
        theme === 'electric'
          ? rgb(218 / 255, 234 / 255, 254 / 255)
          : rgb(50 / 255, 104 / 255, 198 / 255);
      const dividerColor =
        theme === 'white'
          ? rgb(212 / 255, 226 / 255, 247 / 255)
          : rgb(140 / 255, 183 / 255, 238 / 255);

      page.drawRectangle({ x: 0, y: 0, width: W, height: H, color: bgColor });
      page.drawRectangle({ x: 0, y: H - 5, width: W, height: 5, color: accentColor });

      if (theme === 'white') {
        page.drawRectangle({
          x: 0.5,
          y: 0.5,
          width: W - 1,
          height: H - 1,
          borderColor: rgb(212 / 255, 226 / 255, 247 / 255),
          borderWidth: 1,
        });
      }

      const companyText = sanitizePdfText(company || 'BLU VERIFIED PRO').toUpperCase();
      page.drawText(companyText.slice(0, 40), {
        x: 32,
        y: H - 36,
        size: 8.5,
        font: fontBold,
        color: textMuted,
      });

      // Embed optional uploaded portrait photo
      let textX = 32;
      if (photoDataUrl) {
        const base64 = photoDataUrl.split(',')[1];
        if (base64) {
          const photoBytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
          const embeddedPhoto = await pdfDoc.embedPng(photoBytes);
          const photoSize = 54;
          const photoY = H - 104;
          page.drawRectangle({
            x: 30,
            y: photoY - 2,
            width: photoSize + 4,
            height: photoSize + 4,
            color: rgb(1, 1, 1),
          });
          page.drawImage(embeddedPhoto, {
            x: 32,
            y: photoY,
            width: photoSize,
            height: photoSize,
          });
          textX = 98;
        }
      }

      page.drawText(sanitizePdfText(name || 'Your Name').slice(0, photoDataUrl ? 24 : 32), {
        x: textX,
        y: H - 68,
        size: photoDataUrl ? 18 : 21,
        font: fontBold,
        color: textPrimary,
      });

      page.drawText(sanitizePdfText(title || '').slice(0, photoDataUrl ? 34 : 46), {
        x: textX,
        y: H - 86,
        size: 10.5,
        font: fontRegular,
        color: textMuted,
      });

      const tagLines = wrapLines(tagline, photoDataUrl ? 34 : 46).slice(0, 2);
      tagLines.forEach((line, idx) => {
        page.drawText(line, {
          x: textX,
          y: H - 106 - idx * 13,
          size: 9,
          font: fontRegular,
          color: textMuted,
        });
      });

      page.drawLine({
        start: { x: 32, y: 112 },
        end: { x: W - 142, y: 112 },
        thickness: 0.75,
        color: dividerColor,
        opacity: theme === 'white' ? 1 : 0.25,
      });

      const contacts = [
        phone ? `Tel: ${sanitizePdfText(phone)}` : '',
        email ? `Email: ${sanitizePdfText(email)}` : '',
        city ? `Area: ${sanitizePdfText(city)}` : '',
        website ? `Web: ${sanitizePdfText(website)}` : '',
      ].filter(Boolean);

      contacts.forEach((line, idx) => {
        page.drawText(line.slice(0, 48), {
          x: 32,
          y: 92 - idx * 18,
          size: 9.5,
          font: fontRegular,
          color: textPrimary,
        });
      });

      if (qrUrl) {
        const base64 = qrUrl.split(',')[1];
        if (base64) {
          const qrBytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
          const qrImage = await pdfDoc.embedPng(qrBytes);
          const qrBox = 98;
          const qrX = W - qrBox - 30;
          const qrY = (H - qrBox) / 2;

          page.drawRectangle({
            x: qrX - 6,
            y: qrY - 6,
            width: qrBox + 12,
            height: qrBox + 12,
            color: rgb(1, 1, 1),
          });
          page.drawImage(qrImage, {
            x: qrX,
            y: qrY,
            width: qrBox,
            height: qrBox,
          });
          page.drawText('SCAN CONTACT', {
            x: qrX + 12,
            y: qrY - 22,
            size: 7.5,
            font: fontBold,
            color: textMuted,
          });
        }
      }

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'blu'}-business-card.pdf`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    } finally {
      setExportingPdf(false);
    }
  }

  const themeClass =
    theme === 'electric'
      ? 'bg-blu-electric text-white border-blu-electricHover'
      : theme === 'navy'
        ? 'bg-blu-charcoal text-white border-blu-charcoal3'
        : 'bg-white text-blu-ink border-blu-border';

  const mutedClass = theme === 'white' ? 'text-blu-inkSecondary' : 'text-white/80';
  const initials = (name || 'BP')
    .split(' ')
    .filter(Boolean)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <ToolShell
      title={tx('BLU Digital Business Card')}
      subtitle={tx('Upload your portrait photo, customize your details, and download a crisp PNG, printable PDF, or .vcf contact card free in your browser.')}
      actions={
        <>
          <button type="button" onClick={downloadVcf} className="blu-btn-outline !px-3 !py-1.5 !text-xs">
            <Download className="h-3.5 w-3.5" aria-hidden="true" /> {tx('Download .vcf')}
          </button>
          <button
            type="button"
            onClick={downloadCardPng}
            disabled={exportingPng}
            className="blu-btn-outline !px-3 !py-1.5 !text-xs"
          >
            <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
            {exportingPng ? tx('Exporting PNG…') : tx('Download PNG')}
          </button>
          <button
            type="button"
            onClick={downloadCardPdf}
            disabled={exportingPdf}
            className="blu-btn-primary !px-3.5 !py-1.5 !text-xs"
          >
            <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
            {exportingPdf ? tx('Generating PDF…') : tx('Download PDF')}
          </button>
        </>
      }
    >
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Editor Form */}
        <div className="blu-bento-card space-y-5 p-6 lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-base font-bold text-blu-ink">{tx('Card Details')}</h2>
            <div className="flex gap-1.5">
              {(
                [
                  ['navy', 'Deep Navy'],
                  ['electric', 'Brand Blue'],
                  ['white', 'Pure White'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={theme === id}
                  onClick={() => setTheme(id)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition-[background-color,color,border-color,transform] duration-150 active:scale-[0.97] ${
                    theme === id
                      ? 'bg-blu-charcoal text-white'
                      : 'border border-blu-border bg-white text-blu-inkSecondary hover:border-blu-ink'
                  }`}
                >
                  {tx(label)}
                </button>
              ))}
            </div>
          </div>

          {/* Portrait Photo Uploader */}
          <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-blu-border bg-blu-warm/60 p-4">
            {photoDataUrl ? (
              <img
                src={photoDataUrl}
                alt={tx('Your card portrait preview')}
                width={64}
                height={64}
                className="h-16 w-16 shrink-0 rounded-full border-2 border-white object-cover shadow-sm ring-1 ring-blu-border"
              />
            ) : (
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-blu-charcoal font-display text-lg font-extrabold text-white">
                {initials}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-blu-ink">{tx('Your Photo / Portrait')}</p>
              <p className="mt-0.5 text-xs text-blu-inkSecondary">
                {tx('Included automatically on your live card, PNG download, and printable PDF. Stays private in your browser.')}
              </p>
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-blu-electric px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blu-electricHover">
                  <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                  {photoDataUrl ? tx('Change Photo') : tx('Upload Photo')}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>
                {photoDataUrl && (
                  <button
                    type="button"
                    onClick={() => setPhotoDataUrl('')}
                    className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    {tx('Remove')}
                  </button>
                )}
              </div>
              {photoError && (
                <p role="alert" className="mt-1.5 text-xs font-semibold text-blu-danger">
                  {photoError}
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2">
            <div>
              <label htmlFor="card-name" className="text-xs font-semibold text-blu-ink">{tx('Full Name')}</label>
              <input id="card-name" value={name} onChange={(e) => setName(e.target.value)} className="blu-input mt-1" />
            </div>
            <div>
              <label htmlFor="card-title" className="text-xs font-semibold text-blu-ink">{tx('Role / Trade Title')}</label>
              <input id="card-title" value={title} onChange={(e) => setTitle(e.target.value)} className="blu-input mt-1" />
            </div>
            <div>
              <label htmlFor="card-company" className="text-xs font-semibold text-blu-ink">{tx('Business / Brand')}</label>
              <input id="card-company" value={company} onChange={(e) => setCompany(e.target.value)} className="blu-input mt-1" />
            </div>
            <div>
              <label htmlFor="card-city" className="text-xs font-semibold text-blu-ink">{tx('City / Area')}</label>
              <input id="card-city" value={city} onChange={(e) => setCity(e.target.value)} className="blu-input mt-1" />
            </div>
            <div>
              <label htmlFor="card-phone" className="text-xs font-semibold text-blu-ink">{tx('Phone')}</label>
              <input id="card-phone" type="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="blu-input mt-1" />
            </div>
            <div>
              <label htmlFor="card-wa" className="text-xs font-semibold text-blu-ink">{tx('WhatsApp Number')}</label>
              <input id="card-wa" type="tel" inputMode="tel" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} className="blu-input mt-1" />
            </div>
            <div>
              <label htmlFor="card-email" className="text-xs font-semibold text-blu-ink">{tx('Email')}</label>
              <input id="card-email" type="email" spellCheck={false} value={email} onChange={(e) => setEmail(e.target.value)} className="blu-input mt-1" />
            </div>
            <div>
              <label htmlFor="card-web" className="text-xs font-semibold text-blu-ink">{tx('Website / BLU Profile URL')}</label>
              <input id="card-web" type="url" spellCheck={false} value={website} onChange={(e) => setWebsite(e.target.value)} className="blu-input mt-1" />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="card-tagline" className="text-xs font-semibold text-blu-ink">{tx('Short Specialty Tagline')}</label>
              <input id="card-tagline" value={tagline} onChange={(e) => setTagline(e.target.value)} className="blu-input mt-1" />
            </div>
          </div>
        </div>

        {/* Live Card Preview */}
        <div className="blu-bento-card flex flex-col items-center justify-center p-6 sm:p-8 lg:col-span-6">
          <div className={`relative w-full max-w-md overflow-hidden rounded-3xl border p-7 shadow-blu-elevated ${themeClass}`}>
            <div
              className={`absolute inset-x-0 top-0 h-1.5 ${
                theme === 'electric' ? 'bg-blu-iceInk' : 'bg-blu-electric'
              }`}
            />
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <BluLogo variant="mark" theme={theme === 'white' ? 'light' : 'dark'} size="sm" />
                  <span className={`truncate text-[10px] font-bold uppercase tracking-[0.18em] ${mutedClass}`}>
                    {company || tx('BLU Verified Pro')}
                  </span>
                </div>

                <div className="mt-4 flex items-center gap-3.5">
                  {photoDataUrl ? (
                    <img
                      src={photoDataUrl}
                      alt={name}
                      width={56}
                      height={56}
                      className="h-14 w-14 shrink-0 rounded-full border-2 border-white/80 object-cover shadow-sm"
                    />
                  ) : (
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full font-display text-sm font-extrabold ${
                        theme === 'white'
                          ? 'bg-blu-charcoal text-white'
                          : 'bg-white/15 text-white'
                      }`}
                    >
                      {initials}
                    </div>
                  )}
                  <div className="min-w-0">
                    <h3 className="truncate font-display text-xl font-extrabold tracking-tight sm:text-2xl">
                      {name}
                    </h3>
                    <p className={`mt-0.5 line-clamp-2 text-xs font-medium sm:text-sm ${mutedClass}`}>
                      {title}
                    </p>
                  </div>
                </div>
              </div>

              {qrUrl && (
                <div className="shrink-0 rounded-xl bg-white p-1.5 shadow-sm">
                  <img src={qrUrl} alt={tx('Scan vCard QR')} width={80} height={80} className="h-20 w-20" />
                </div>
              )}
            </div>

            {tagline && <p className={`mt-4 text-xs leading-relaxed ${mutedClass}`}>{tagline}</p>}

            <div className={`mt-5 space-y-2 border-t pt-4 text-xs ${theme === 'white' ? 'border-blu-border' : 'border-white/15'}`}>
              {phone && (
                <div className="flex items-center gap-2 tabular-nums">
                  <Phone className="h-3.5 w-3.5 opacity-80" aria-hidden="true" /> {phone}
                </div>
              )}
              {email && (
                <div className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 opacity-80" aria-hidden="true" /> {email}
                </div>
              )}
              {city && (
                <div className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 opacity-80" aria-hidden="true" /> {city}
                </div>
              )}
              {website && (
                <div className="flex items-center gap-2">
                  <Globe className="h-3.5 w-3.5 opacity-80" aria-hidden="true" /> {website}
                </div>
              )}
            </div>

            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={downloadVcf}
                className={`flex-1 rounded-xl py-2.5 text-xs font-semibold transition-[background-color,transform] duration-150 active:scale-[0.97] ${
                  theme === 'white'
                    ? 'bg-blu-charcoal text-white hover:bg-blu-charcoal2'
                    : 'bg-white text-blu-ink hover:bg-blu-warm'
                }`}
              >
                {tx('Save Contact (.vcf)')}
              </button>
              {whatsapp && (
                <a
                  href={`https://wa.me/${whatsapp.replace(/[^\d]/g, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold transition-[background-color,transform] duration-150 active:scale-[0.97] ${
                    theme === 'white'
                      ? 'border border-blu-borderStrong text-blu-ink hover:border-blu-ink'
                      : 'border border-white/25 bg-white/10 text-white hover:bg-white/20'
                  }`}
                >
                  <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" /> {tx('WhatsApp')}
                </a>
              )}
            </div>
          </div>

          <p className="mt-5 text-center text-xs text-blu-inkMuted">
            {tx('Both Download PNG and Download PDF include your uploaded portrait photo and scannable vCard QR code.')}
          </p>
        </div>
      </div>
    </ToolShell>
  );
}
