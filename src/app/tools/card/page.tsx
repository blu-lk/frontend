'use client';

import { useEffect, useState } from 'react';
import { useT } from '@/lib/i18n';
import QRCode from 'qrcode';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { Download, FileDown, Globe, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { ToolShell } from '@/components/tools/ToolShell';
import { CloudSaveButton } from '@/components/tools/CloudSaveButton';
import { BluLogo } from '@/components/brand/BluLogo';

type CardTheme = 'electric' | 'graphite' | 'white';

function sanitizePdfText(str: string): string {
  // Standard PDF WinAnsi fonts safely render Latin-1; normalize fancy symbols gracefully.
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
  const [theme, setTheme] = useState<CardTheme>('graphite');
  const [qrUrl, setQrUrl] = useState('');
  const [exporting, setExporting] = useState(false);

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

  function downloadVcf() {
    const blob = new Blob([vcard], { type: 'text/vcard;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${name.toLowerCase().replace(/\s+/g, '-') || 'blu-card'}.vcf`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function downloadCardPdf() {
    setExporting(true);
    try {
      const pdfDoc = await PDFDocument.create();
      // Exact crisp business card proportions (460 x 272 pt) containing ONLY the card
      const W = 460;
      const H = 272;
      const page = pdfDoc.addPage([W, H]);

      const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
      const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);

      const bgColor =
        theme === 'electric'
          ? rgb(50 / 255, 104 / 255, 198 / 255)
          : theme === 'graphite'
          ? rgb(25 / 255, 52 / 255, 95 / 255)
          : rgb(1, 1, 1);

      const textPrimary = theme === 'white' ? rgb(26 / 255, 51 / 255, 93 / 255) : rgb(1, 1, 1);
      const textMuted =
        theme === 'white'
          ? rgb(74 / 255, 93 / 255, 122 / 255)
          : rgb(183 / 255, 207 / 255, 240 / 255);
      const accentColor =
        theme === 'electric' ? rgb(218 / 255, 234 / 255, 254 / 255) : rgb(50 / 255, 104 / 255, 198 / 255);
      const dividerColor =
        theme === 'white' ? rgb(212 / 255, 226 / 255, 247 / 255) : rgb(140 / 255, 183 / 255, 238 / 255);

      // Full card surface
      page.drawRectangle({ x: 0, y: 0, width: W, height: H, color: bgColor });

      // Clean architectural top accent bar
      page.drawRectangle({ x: 0, y: H - 5, width: W, height: 5, color: accentColor });

      // Subtle border for white theme
      if (theme === 'white') {
        page.drawRectangle({
          x: 0.5,
          y: 0.5,
          width: W - 1,
          height: H - 1,
          borderColor: rgb(229 / 255, 231 / 255, 235 / 255),
          borderWidth: 1,
        });
      }

      // Company / Brand header
      const companyText = sanitizePdfText(company || 'BLU VERIFIED PRO').toUpperCase();
      page.drawText(companyText.slice(0, 40), {
        x: 32,
        y: H - 38,
        size: 8.5,
        font: fontBold,
        color: textMuted,
      });

      // Full Name
      page.drawText(sanitizePdfText(name || 'Your Name').slice(0, 32), {
        x: 32,
        y: H - 70,
        size: 21,
        font: fontBold,
        color: textPrimary,
      });

      // Trade Title
      page.drawText(sanitizePdfText(title || '').slice(0, 48), {
        x: 32,
        y: H - 90,
        size: 11,
        font: fontRegular,
        color: textMuted,
      });

      // Specialty Tagline (up to 2 crisp wrapped lines)
      const tagLines = wrapLines(tagline, 46).slice(0, 2);
      tagLines.forEach((line, idx) => {
        page.drawText(line, {
          x: 32,
          y: H - 116 - idx * 14,
          size: 9.5,
          font: fontRegular,
          color: textMuted,
        });
      });

      // Hairline separator above contact details
      page.drawLine({
        start: { x: 32, y: 112 },
        end: { x: W - 142, y: 112 },
        thickness: 0.75,
        color: dividerColor,
        opacity: theme === 'white' ? 1 : 0.22,
      });

      // Contact Details rows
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

      // Embed Scannable vCard QR Code on the right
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
      setExporting(false);
    }
  }

  const themeClass =
    theme === 'electric'
      ? 'bg-blu-electric text-white border-blu-electricHover'
      : theme === 'graphite'
      ? 'bg-blu-charcoal text-white border-blu-charcoal3'
      : 'bg-white text-blu-ink border-blu-border';

  const mutedClass = theme === 'white' ? 'text-blu-inkSecondary' : 'text-white/80';

  return (
    <ToolShell
      title={tx('Blu Digital Business Card')}
      subtitle={tx('Design a clean business card with scannable vCard QR code and direct card-only PDF export.')}
      actions={
        <>
          <CloudSaveButton
            kind="business"
            title={tx('Business Card: {0}', [name])}
            payload={{ type: 'business_card', name, title, company, city, phone, whatsapp, email, website, tagline, theme }}
          />
          <button onClick={downloadVcf} className="blu-btn-outline !py-1.5 !px-3 !text-xs">
            <Download className="h-3.5 w-3.5" />{' '}{tx('Download .vcf')}
          </button>
          <button
            onClick={downloadCardPdf}
            disabled={exporting}
            className="blu-btn-primary !py-1.5 !px-3.5 !text-xs"
          >
            <FileDown className="h-3.5 w-3.5" />
            {exporting ? tx('Generating PDF...') : tx('Download Card PDF')}
          </button>
        </>
      }
    >
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Editor Form */}
        <div className="blu-card p-6 space-y-4 lg:col-span-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-blu-ink">{tx('Card Details')}</h2>
            <div className="flex gap-1.5">
              {(
                [
                  ['graphite', 'Graphite'],
                  ['electric', 'Electric Blue'],
                  ['white', 'Pure White'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTheme(id)}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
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

          <div className="grid gap-3.5 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-blu-ink">{tx('Full Name')}</label>
              <input value={name} onChange={(e) => setName(e.target.value)} className="blu-input mt-1" />
            </div>
            <div>
              <label className="text-xs font-semibold text-blu-ink">{tx('Role / Trade Title')}</label>
              <input value={title} onChange={(e) => setTitle(e.target.value)} className="blu-input mt-1" />
            </div>
            <div>
              <label className="text-xs font-semibold text-blu-ink">{tx('Business / Brand')}</label>
              <input value={company} onChange={(e) => setCompany(e.target.value)} className="blu-input mt-1" />
            </div>
            <div>
              <label className="text-xs font-semibold text-blu-ink">{tx('City / Area')}</label>
              <input value={city} onChange={(e) => setCity(e.target.value)} className="blu-input mt-1" />
            </div>
            <div>
              <label className="text-xs font-semibold text-blu-ink">{tx('Phone')}</label>
              <input value={phone} onChange={(e) => setPhone(e.target.value)} className="blu-input mt-1" />
            </div>
            <div>
              <label className="text-xs font-semibold text-blu-ink">{tx('WhatsApp Number')}</label>
              <input value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} className="blu-input mt-1" />
            </div>
            <div>
              <label className="text-xs font-semibold text-blu-ink">{tx('Email')}</label>
              <input value={email} onChange={(e) => setEmail(e.target.value)} className="blu-input mt-1" />
            </div>
            <div>
              <label className="text-xs font-semibold text-blu-ink">{tx('Website')}</label>
              <input value={website} onChange={(e) => setWebsite(e.target.value)} className="blu-input mt-1" />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-blu-ink">{tx('Short Specialty Tagline')}</label>
              <input value={tagline} onChange={(e) => setTagline(e.target.value)} className="blu-input mt-1" />
            </div>
          </div>
        </div>

        {/* Live Card Preview */}
        <div className="lg:col-span-6 flex flex-col items-center justify-center rounded-2xl border border-blu-border bg-white p-8">
          <div className={`relative w-full max-w-md overflow-hidden rounded-2xl border p-7 shadow-blu-elevated ${themeClass}`}>
            <div
              className={`absolute inset-x-0 top-0 h-1 ${
                theme === 'electric' ? 'bg-white' : 'bg-blu-electric'
              }`}
            />
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <BluLogo variant="mark" theme={theme === 'white' ? 'light' : 'dark'} size="sm" />
                  <span className={`text-[10px] font-semibold uppercase tracking-[0.18em] ${mutedClass}`}>
                    {company || tx('BLU Verified Pro')}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-2xl font-bold tracking-tight">{name}</h3>
                <p className={`mt-0.5 text-sm font-medium ${mutedClass}`}>{title}</p>
              </div>
              {qrUrl && (
                <div className="shrink-0 rounded-xl bg-white p-1.5 shadow-sm">
                  <img src={qrUrl} alt={tx('Scan vCard QR')} className="h-20 w-20" />
                </div>
              )}
            </div>

            {tagline && <p className={`mt-4 text-xs leading-relaxed ${mutedClass}`}>{tagline}</p>}

            <div className={`mt-6 space-y-2 border-t pt-4 text-xs ${theme === 'white' ? 'border-blu-border' : 'border-white/15'}`}>
              {phone && (
                <div className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 opacity-80" /> {phone}
                </div>
              )}
              {email && (
                <div className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 opacity-80" /> {email}
                </div>
              )}
              {city && (
                <div className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 opacity-80" /> {city}
                </div>
              )}
              {website && (
                <div className="flex items-center gap-2">
                  <Globe className="h-3.5 w-3.5 opacity-80" /> {website}
                </div>
              )}
            </div>

            <div className="mt-5 flex gap-2">
              <button
                onClick={downloadVcf}
                className={`flex-1 rounded-xl py-2.5 text-xs font-semibold transition ${
                  theme === 'white'
                    ? 'bg-blu-charcoal text-white hover:bg-blu-charcoal3'
                    : 'bg-white text-blu-ink hover:bg-white/90'
                }`}
              >
                {tx('Save Contact (.vcf)')}
              </button>
              {whatsapp && (
                <a
                  href={`https://wa.me/${whatsapp.replace(/[^\d]/g, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold ${
                    theme === 'white'
                      ? 'border border-blu-border text-blu-ink'
                      : 'border border-white/25 bg-white/10 text-white'
                  }`}
                >
                  <MessageCircle className="h-3.5 w-3.5" />{' '}{tx('WhatsApp')}
                </a>
              )}
            </div>
          </div>

          <p className="mt-5 text-center text-xs text-blu-inkMuted">
            {tx('“Download Card PDF” creates a clean PDF of the card only, including your QR code.')}
          </p>
        </div>
      </div>
    </ToolShell>
  );
}
