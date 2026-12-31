'use client';

import { useEffect, useState } from 'react';
import { useT } from '@/lib/i18n';
import QRCode from 'qrcode';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import {
  Check,
  Copy,
  Download,
  Eye,
  EyeOff,
  FileDown,
  Link2,
  Mail,
  MessageCircle,
  Phone,
  Type,
  UserCheck,
  UserSquare2,
  Wifi,
} from 'lucide-react';
import { ToolShell } from '@/components/tools/ToolShell';
import { useAuth } from '@/lib/auth';
import { apiFetch } from '@/lib/api';
import type { ProfessionalProfileDetail } from '@/types/pro';

type QrMode = 'whatsapp' | 'vcard' | 'phone' | 'url' | 'wifi' | 'text' | 'email';
type EcLevel = 'L' | 'M' | 'Q' | 'H';

const presets = [
  { name: 'Deep Navy', fg: '#19345F', bg: '#FFFFFF' },
  { name: 'BLU Royal', fg: '#3268C6', bg: '#FFFFFF' },
  { name: 'Dark Navy Card', fg: '#DAEAFE', bg: '#19345F' },
  { name: 'Blueprint Ice', fg: '#19345F', bg: '#EDF3FF' },
];

function escapeWifiField(v: string): string {
  return v.replace(/([\\;,:"])/g, '\\$1');
}

export default function QrStudioPage() {
  const tx = useT();
  const { authenticated } = useAuth();
  const [myProfile, setMyProfile] = useState<ProfessionalProfileDetail | null>(null);
  const [mode, setMode] = useState<QrMode>('whatsapp');

  // Wi-Fi + Password + Security + Hidden
  const [wifiSsid, setWifiSsid] = useState('BluResidence_5G');
  const [wifiPass, setWifiPass] = useState('BluHome2026');
  const [wifiEnc, setWifiEnc] = useState<'WPA' | 'WEP' | 'nopass'>('WPA');
  const [wifiHidden, setWifiHidden] = useState(false);
  const [showWifiPass, setShowWifiPass] = useState(true);

  // vCard Contact
  const [vName, setVName] = useState('Kasun Perera');
  const [vTitle, setVTitle] = useState('Master Technician');
  const [vOrg, setVOrg] = useState('Blu Sri Lanka');
  const [vPhone, setVPhone] = useState('+94 77 123 4567');
  const [vEmail, setVEmail] = useState('kasun@blu.lk');
  const [vWebsite, setVWebsite] = useState('https://blu.lk');
  const [vAddress, setVAddress] = useState('Colombo, Sri Lanka');

  // Phone, Text, URL, WhatsApp, Email
  const [phoneNum, setPhoneNum] = useState('+94 77 793 4540');
  const [textVal, setTextVal] = useState('View my verified Sri Lanka trade profile and completed work on Blu: https://blu.lk/professionals');
  const [urlVal, setUrlVal] = useState('https://blu.lk/professionals');
  const [waPhone, setWaPhone] = useState('94777934540');
  const [waMsg, setWaMsg] = useState('Hi, I found your Blu Professional Profile and would like to discuss a project.');
  const [emailTo, setEmailTo] = useState('support@blu.lk');
  const [emailSub, setEmailSub] = useState('Project & Career Inquiry');
  const [emailBody, setEmailBody] = useState('Hello,');

  // Style & Export Controls
  const [fg, setFg] = useState('#19345F');
  const [bg, setBg] = useState('#FFFFFF');
  const [ecLevel, setEcLevel] = useState<EcLevel>('M');
  const [resolution, setResolution] = useState<number>(1024);
  const [cardLabel, setCardLabel] = useState('Scan with your camera');
  const [dataUrl, setDataUrl] = useState('');
  const [svgStr, setSvgStr] = useState('');
  const [qrError, setQrError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!authenticated) return;
    apiFetch<{ has_profile?: boolean; profile?: ProfessionalProfileDetail | null }>('/api/v1/me/profile')
      .then((res) => {
        if (res.has_profile && res.profile) setMyProfile(res.profile);
      })
      .catch(() => {});
  }, [authenticated]);

  function fillFromProfile() {
    if (!myProfile) return;
    const rawNum = myProfile.whatsapp_number || myProfile.phone || '';
    const digits = rawNum.replace(/[^\d]/g, '');
    if (digits) setWaPhone(digits);
    if (rawNum) {
      setPhoneNum(rawNum);
      setVPhone(rawNum);
    }
    if (myProfile.name) setVName(myProfile.name);
    if (myProfile.headline) setVTitle(myProfile.headline);
    if (myProfile.district) setVAddress(`${myProfile.district}, Sri Lanka`);
    if (myProfile.slug) {
      const profileUrl = `https://blu.lk/in/${myProfile.slug}`;
      setUrlVal(profileUrl);
      setVWebsite(profileUrl);
      setWaMsg(`Hi ${myProfile.name}, I saw your BLU profile (${profileUrl}) and would like to discuss a job.`);
    }
  }

  const payload = (() => {
    switch (mode) {
      case 'wifi': {
        const s = escapeWifiField(wifiSsid.trim());
        const p = wifiEnc === 'nopass' ? '' : escapeWifiField(wifiPass);
        const h = wifiHidden ? 'H:true;' : '';
        return `WIFI:T:${wifiEnc};S:${s};P:${p};${h};`;
      }
      case 'vcard':
        return [
          'BEGIN:VCARD',
          'VERSION:3.0',
          `FN:${vName.trim()}`,
          vOrg.trim() ? `ORG:${vOrg.trim()}` : '',
          vTitle.trim() ? `TITLE:${vTitle.trim()}` : '',
          vPhone.trim() ? `TEL;TYPE=CELL:${vPhone.trim()}` : '',
          vEmail.trim() ? `EMAIL:${vEmail.trim()}` : '',
          vWebsite.trim() ? `URL:${vWebsite.trim()}` : '',
          vAddress.trim() ? `ADR;TYPE=WORK:;;${vAddress.trim()};;;;` : '',
          'END:VCARD',
        ]
          .filter(Boolean)
          .join('\r\n');
      case 'phone':
        return `tel:${phoneNum.replace(/\s+/g, '')}`;
      case 'text':
        return textVal || 'Blu';
      case 'url':
        return urlVal.trim() || 'https://blu.lk';
      case 'whatsapp': {
        const clean = waPhone.replace(/[^\d]/g, '');
        return `https://wa.me/${clean}${waMsg ? `?text=${encodeURIComponent(waMsg)}` : ''}`;
      }
      case 'email':
        return `mailto:${emailTo}?subject=${encodeURIComponent(emailSub)}&body=${encodeURIComponent(
          emailBody
        )}`;
    }
  })();

  useEffect(() => {
    QRCode.toDataURL(payload, {
      width: resolution,
      margin: 2,
      errorCorrectionLevel: ecLevel,
      color: { dark: fg, light: bg },
    })
      .then((u) => {
        setDataUrl(u);
        setQrError('');
      })
      .catch(() => {
        setDataUrl('');
        setQrError(tx('Payload exceeds QR code capacity. Shorten text or lower error correction level.'));
      });

    QRCode.toString(payload, {
      type: 'svg',
      margin: 2,
      errorCorrectionLevel: ecLevel,
      color: { dark: fg, light: bg },
    })
      .then(setSvgStr)
      .catch(() => setSvgStr(''));
  }, [payload, fg, bg, ecLevel, resolution, tx]);

  function downloadPng() {
    if (!dataUrl) return;
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `blu-qr-${mode}.png`;
    a.click();
  }

  function downloadSvg() {
    if (!svgStr) return;
    const blob = new Blob([svgStr], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `blu-qr-${mode}.svg`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function downloadQrPdf() {
    if (!dataUrl) return;
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([320, 380]);
    const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);

    page.drawRectangle({ x: 0, y: 0, width: 320, height: 380, color: rgb(1, 1, 1) });
    page.drawRectangle({ x: 0, y: 374, width: 320, height: 6, color: rgb(50 / 255, 104 / 255, 198 / 255) });

    const base64 = dataUrl.split(',')[1];
    if (base64) {
      const qrBytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
      const qrImg = await pdfDoc.embedPng(qrBytes);
      page.drawImage(qrImg, { x: 40, y: 105, width: 240, height: 240 });
    }

    const titleText =
      mode === 'wifi'
        ? `Wi-Fi: ${wifiSsid}`
        : mode === 'vcard'
        ? vName
        : mode === 'phone'
        ? phoneNum
        : mode.toUpperCase();

    page.drawText(titleText.replace(/[^\x20-\x7E]/g, ' ').slice(0, 34), {
      x: 40,
      y: 74,
      size: 13,
      font: fontBold,
      color: rgb(25 / 255, 52 / 255, 95 / 255),
    });

    const subText =
      mode === 'wifi' && wifiEnc !== 'nopass' && showWifiPass
        ? `Password: ${wifiPass}`
        : cardLabel;
    page.drawText(subText.replace(/[^\x20-\x7E]/g, ' ').slice(0, 42), {
      x: 40,
      y: 54,
      size: 10,
      font: fontRegular,
      color: rgb(74 / 255, 93 / 255, 122 / 255),
    });

    const bytes = await pdfDoc.save();
    const url = URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type: 'application/pdf' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `blu-qr-${mode}-card.pdf`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  async function copyPayload() {
    try {
      await navigator.clipboard.writeText(payload);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  }

  const tabs: { id: QrMode; label: string; icon: typeof Link2 }[] = [
    { id: 'whatsapp', label: tx('WhatsApp'), icon: MessageCircle },
    { id: 'vcard', label: tx('vCard Contact'), icon: UserSquare2 },
    { id: 'phone', label: tx('Phone Number'), icon: Phone },
    { id: 'url', label: tx('BLU Profile / URL'), icon: Link2 },
    { id: 'wifi', label: tx('Wi-Fi'), icon: Wifi },
    { id: 'text', label: tx('Plain Text'), icon: Type },
    { id: 'email', label: tx('Email'), icon: Mail },
  ];

  return (
    <ToolShell
      title={tx('BLU QR Code Studio')}
      subtitle={tx('Generate scannable QR codes for WhatsApp booking chats, vCard phone contacts, BLU profile links, phone numbers, and Wi-Fi.')}
      actions={
        myProfile ? (
          <button
            type="button"
            onClick={fillFromProfile}
            className="blu-btn-outline !py-1.5 !px-3.5 !text-xs"
          >
            <UserCheck className="h-3.5 w-3.5 text-blu-electric" aria-hidden="true" />
            {tx('Fill from my BLU Profile')}
          </button>
        ) : undefined
      }
    >
      {/* Mode Pills */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setMode(t.id)}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${
              mode === t.id
                ? 'bg-blu-charcoal text-white'
                : 'border border-blu-borderStrong bg-white text-blu-ink hover:border-blu-ink'
            }`}
          >
            <t.icon
              className={`h-3.5 w-3.5 ${mode === t.id ? 'text-blu-sky' : 'text-blu-electric'}`}
            />
            {tx(t.label)}
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Form */}
        <div className="blu-card p-7 space-y-5 lg:col-span-7">
          {mode === 'wifi' && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="qr-wifi-ssid" className="text-xs font-semibold text-blu-ink">{tx('Network Name (SSID)')}</label>
                <input
                  id="qr-wifi-ssid"
                  value={wifiSsid}
                  onChange={(e) => setWifiSsid(e.target.value)}
                  placeholder={tx('MyHome_WiFi')}
                  className="blu-input mt-1.5"
                />
              </div>
              <div>
                <label htmlFor="qr-wifi-enc" className="text-xs font-semibold text-blu-ink">{tx('Security Encryption')}</label>
                <select
                  id="qr-wifi-enc"
                  value={wifiEnc}
                  onChange={(e) => setWifiEnc(e.target.value as 'WPA' | 'WEP' | 'nopass')}
                  className="blu-input mt-1.5"
                >
                  <option value="WPA">{tx('WPA / WPA2 / WPA3')}</option>
                  <option value="WEP">{tx('WEP')}</option>
                  <option value="nopass">{tx('Open (No Password)')}</option>
                </select>
              </div>
              {wifiEnc !== 'nopass' && (
                <div className="sm:col-span-2">
                  <label htmlFor="qr-wifi-pass" className="text-xs font-semibold text-blu-ink">{tx('Wi-Fi Password')}</label>
                  <div className="relative mt-1.5">
                    <input
                      id="qr-wifi-pass"
                      type={showWifiPass ? 'text' : 'password'}
                      value={wifiPass}
                      onChange={(e) => setWifiPass(e.target.value)}
                      placeholder={tx('Enter Wi-Fi password')}
                      className="blu-input pr-11"
                    />
                    <button
                      type="button"
                      onClick={() => setShowWifiPass((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-blu-inkMuted hover:text-blu-ink"
                      aria-label={showWifiPass ? tx('Hide password') : tx('Show password')}
                    >
                      {showWifiPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              )}
              <label className="sm:col-span-2 flex items-center gap-2 text-sm text-blu-ink">
                <input
                  type="checkbox"
                  checked={wifiHidden}
                  onChange={(e) => setWifiHidden(e.target.checked)}
                  className="h-4 w-4 rounded accent-blu-electric"
                />
                {tx('Hidden Wi-Fi Network (SSID not broadcast)')}
              </label>
            </div>
          )}

          {mode === 'vcard' && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-blu-ink">{tx('Full Name')}</label>
                <input value={vName} onChange={(e) => setVName(e.target.value)} className="blu-input mt-1.5" />
              </div>
              <div>
                <label className="text-xs font-semibold text-blu-ink">{tx('Job Title / Role')}</label>
                <input value={vTitle} onChange={(e) => setVTitle(e.target.value)} className="blu-input mt-1.5" />
              </div>
              <div>
                <label className="text-xs font-semibold text-blu-ink">{tx('Company / Organization')}</label>
                <input value={vOrg} onChange={(e) => setVOrg(e.target.value)} className="blu-input mt-1.5" />
              </div>
              <div>
                <label className="text-xs font-semibold text-blu-ink">{tx('Phone Number')}</label>
                <input value={vPhone} onChange={(e) => setVPhone(e.target.value)} className="blu-input mt-1.5" />
              </div>
              <div>
                <label className="text-xs font-semibold text-blu-ink">{tx('Email')}</label>
                <input value={vEmail} onChange={(e) => setVEmail(e.target.value)} className="blu-input mt-1.5" />
              </div>
              <div>
                <label className="text-xs font-semibold text-blu-ink">{tx('Website')}</label>
                <input value={vWebsite} onChange={(e) => setVWebsite(e.target.value)} className="blu-input mt-1.5" />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-blu-ink">{tx('Address / City')}</label>
                <input value={vAddress} onChange={(e) => setVAddress(e.target.value)} className="blu-input mt-1.5" />
              </div>
            </div>
          )}

          {mode === 'phone' && (
            <div>
              <label className="text-xs font-semibold text-blu-ink">{tx('Phone Number (with country code)')}</label>
              <input
                value={phoneNum}
                onChange={(e) => setPhoneNum(e.target.value)}
                placeholder="+94 77 123 4567"
                className="blu-input mt-1.5"
              />
              <p className="mt-1.5 text-xs text-blu-inkMuted">
                {tx('Scanning opens the phone dialer immediately with this number.')}
              </p>
            </div>
          )}

          {mode === 'text' && (
            <div>
              <label className="text-xs font-semibold text-blu-ink">{tx('Plain Text / Note / Credentials')}</label>
              <textarea
                rows={5}
                value={textVal}
                onChange={(e) => setTextVal(e.target.value)}
                placeholder={tx('Type any text, instructions, bank details, or codes...')}
                className="blu-input mt-1.5"
              />
            </div>
          )}

          {mode === 'url' && (
            <div>
              <label className="text-xs font-semibold text-blu-ink">{tx('Destination Website URL')}</label>
              <input value={urlVal} onChange={(e) => setUrlVal(e.target.value)} className="blu-input mt-1.5" />
            </div>
          )}

          {mode === 'whatsapp' && (
            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-blu-ink">{tx('WhatsApp Number (digits with country code)')}</label>
                <input value={waPhone} onChange={(e) => setWaPhone(e.target.value)} className="blu-input mt-1.5" />
              </div>
              <div>
                <label className="text-xs font-semibold text-blu-ink">{tx('Pre-filled Message')}</label>
                <textarea rows={3} value={waMsg} onChange={(e) => setWaMsg(e.target.value)} className="blu-input mt-1.5" />
              </div>
            </div>
          )}

          {mode === 'email' && (
            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-blu-ink">{tx('Recipient Email')}</label>
                <input value={emailTo} onChange={(e) => setEmailTo(e.target.value)} className="blu-input mt-1.5" />
              </div>
              <div>
                <label className="text-xs font-semibold text-blu-ink">{tx('Subject')}</label>
                <input value={emailSub} onChange={(e) => setEmailSub(e.target.value)} className="blu-input mt-1.5" />
              </div>
              <div>
                <label className="text-xs font-semibold text-blu-ink">{tx('Message Body')}</label>
                <textarea rows={3} value={emailBody} onChange={(e) => setEmailBody(e.target.value)} className="blu-input mt-1.5" />
              </div>
            </div>
          )}

          {/* Style, Error Correction & Size */}
          <div className="border-t border-blu-border pt-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-blu-inkMuted">
                {tx('Color Theme Presets')}
              </label>
              <div className="flex items-center gap-3 text-xs">
                <label className="flex items-center gap-1.5 text-blu-inkMuted">
                  {tx('Error Correction')}
                  <select
                    value={ecLevel}
                    onChange={(e) => setEcLevel(e.target.value as EcLevel)}
                    className="rounded-lg border border-blu-borderStrong bg-white px-2 py-1 text-xs font-semibold text-blu-ink"
                  >
                    <option value="L">{tx('Low (7%)')}</option>
                    <option value="M">{tx('Medium (15%)')}</option>
                    <option value="Q">{tx('Quartile (25%)')}</option>
                    <option value="H">{tx('High (30%)')}</option>
                  </select>
                </label>
                <label className="flex items-center gap-1.5 text-blu-inkMuted">
                  {tx('Size')}
                  <select
                    value={resolution}
                    onChange={(e) => setResolution(Number(e.target.value))}
                    className="rounded-lg border border-blu-borderStrong bg-white px-2 py-1 text-xs font-semibold text-blu-ink"
                  >
                    <option value={512}>{tx('512px')}</option>
                    <option value={1024}>{tx('1024px')}</option>
                    <option value={2048}>{tx('2048px')}</option>
                  </select>
                </label>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {presets.map((p) => (
                <button
                  key={p.name}
                  type="button"
                  onClick={() => {
                    setFg(p.fg);
                    setBg(p.bg);
                  }}
                  className="inline-flex items-center gap-2 rounded-full border border-blu-borderStrong bg-white px-3.5 py-1.5 text-xs font-semibold text-blu-ink hover:border-blu-electric"
                >
                  <span
                    className="h-3.5 w-3.5 rounded-full border border-black/15"
                    style={{ background: p.fg }}
                  />
                  {tx(p.name)}
                </button>
              ))}
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <label className="flex items-center gap-2 text-xs font-semibold text-blu-ink">
                {tx('Foreground')}
                <input
                  type="color"
                  value={fg}
                  onChange={(e) => setFg(e.target.value)}
                  className="h-8 w-10 cursor-pointer rounded"
                />
              </label>
              <label className="flex items-center gap-2 text-xs font-semibold text-blu-ink">
                {tx('Background')}
                <input
                  type="color"
                  value={bg}
                  onChange={(e) => setBg(e.target.value)}
                  className="h-8 w-10 cursor-pointer rounded"
                />
              </label>
              <div>
                <input
                  aria-label={tx('PDF Card Caption')}
                  value={cardLabel}
                  onChange={(e) => setCardLabel(e.target.value)}
                  placeholder={tx('PDF Card Caption')}
                  className="blu-input !py-1.5 !text-xs"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Live QR Preview */}
        <div className="blu-card flex flex-col items-center justify-center p-8 lg:col-span-5">
          <div
            className="rounded-3xl border border-blu-border p-6 shadow-blu-soft"
            style={{ backgroundColor: bg }}
          >
            {dataUrl ? (
              <img src={dataUrl} alt={tx('Live QR code')} className="h-60 w-60 rounded-xl" />
            ) : (
              <div className="flex h-60 w-60 items-center justify-center rounded-xl bg-rose-50 p-4 text-center text-xs font-semibold text-rose-700">
                {qrError || tx('Enter content to generate QR code')}
              </div>
            )}
          </div>

          <div className="mt-5 w-full rounded-xl bg-blu-iceSubtle px-3.5 py-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="truncate font-mono text-[11px] text-blu-inkMuted">{payload}</span>
              <button
                type="button"
                onClick={copyPayload}
                className="inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-blu-electric"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? tx('Copied') : tx('Copy')}
              </button>
            </div>
          </div>

          <div className="mt-5 grid w-full grid-cols-3 gap-2.5">
            <button onClick={downloadPng} className="blu-btn-primary !px-3 !py-2.5 !text-xs">
              <Download className="h-3.5 w-3.5" />{' '}{tx('PNG')}
            </button>
            <button onClick={downloadSvg} className="blu-btn-dark !px-3 !py-2.5 !text-xs">
              <Download className="h-3.5 w-3.5" />{' '}{tx('SVG')}
            </button>
            <button onClick={downloadQrPdf} className="blu-btn-outline !px-3 !py-2.5 !text-xs">
              <FileDown className="h-3.5 w-3.5" />{' '}{tx('Card PDF')}
            </button>
          </div>
        </div>
      </div>
    </ToolShell>
  );
}
