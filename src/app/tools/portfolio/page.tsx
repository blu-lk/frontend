'use client';

import { useEffect, useState } from 'react';
import { useT } from '@/lib/i18n';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import {
  Download,
  FileDown,
  ImageOff,
  MapPin,
  MessageCircle,
  Phone,
  Plus,
  Trash2,
  Upload,
  User,
  UserCheck,
  X,
} from 'lucide-react';
import { ToolShell } from '@/components/tools/ToolShell';
import { CloudSaveButton } from '@/components/tools/CloudSaveButton';
import { useAuth } from '@/lib/auth';
import { apiFetch } from '@/lib/api';
import type { ProfessionalProfileDetail } from '@/types/pro';

interface ProjectItem {
  id: string;
  title: string;
  location: string;
  summary: string;
  image?: string;
}

async function imageUrlToPngBytes(src: string): Promise<Uint8Array | null> {
  try {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('Image load failed'));
      img.src = src;
    });
    const canvas = document.createElement('canvas');
    const maxDim = 420;
    const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
    canvas.width = Math.max(1, Math.round((img.naturalWidth || 1) * scale));
    canvas.height = Math.max(1, Math.round((img.naturalHeight || 1) * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/png');
    const base64 = dataUrl.split(',')[1];
    if (!base64) return null;
    return Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  } catch {
    return null;
  }
}

export default function PortfolioBuilderPage() {
  const tx = useT();
  const { authenticated } = useAuth();
  const [myProfile, setMyProfile] = useState<ProfessionalProfileDetail | null>(null);
  const [name, setName] = useState('Nimal Silva & Team');
  const [headline, setHeadline] = useState('Residential Electrical & Solar Installations');
  const [city, setCity] = useState('Colombo & Gampaha');
  const [phone, setPhone] = useState('+94 77 234 5678');
  const [profilePhoto, setProfilePhoto] = useState<string>('');
  const [showProfilePhoto, setShowProfilePhoto] = useState<boolean>(true);
  const [bio, setBio] = useState(
    'Over 9 years of experience handling home rewiring, DB board upgrades, earth-leakage troubleshooting, and rooftop solar commissioning across Western Province.'
  );
  const [servicesText, setServicesText] = useState(
    'Full House Rewiring\nDB Board & RCCB Upgrades\nInverter & Backup Wiring\nIndoor & Outdoor LED Installations'
  );
  const [projects, setProjects] = useState<ProjectItem[]>([
    {
      id: 'p1',
      title: '3-Story Residence Full Rewiring',
      location: 'Nawala, Colombo',
      summary: 'Complete concealed conduit rewiring, 3-phase DB upgrade, and surge protection.',
      image: '/images/studio/trade-electrical.jpg',
    },
    {
      id: 'p2',
      title: 'Apartment Split AC & Circuit Setup',
      location: 'Dehiwala',
      summary: 'Installed 4 dedicated 20A AC isolators and energy-efficient lighting fixtures.',
      image: '/images/studio/trade-cooling.jpg',
    },
  ]);

  const [exportingPdf, setExportingPdf] = useState(false);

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
    if (myProfile.name) setName(myProfile.name);
    if (myProfile.headline) setHeadline(myProfile.headline);
    if (myProfile.district) setCity(myProfile.district);
    if (myProfile.whatsapp_number || myProfile.phone) {
      setPhone(myProfile.whatsapp_number || myProfile.phone || '');
    }
    if (myProfile.bio) setBio(myProfile.bio);
    if (myProfile.skills?.length) {
      setServicesText(myProfile.skills.map((s) => s.name).join('\n'));
    }
    if (myProfile.projects?.length) {
      setProjects(
        myProfile.projects.slice(0, 6).map((p) => ({
          id: String(p.id),
          title: p.title,
          location: p.district || myProfile.district || 'Sri Lanka',
          summary: p.description || '',
          image: p.after_media?.url || p.cover_url || '',
        }))
      );
    }
  }

  function uploadProfilePhoto(file?: File) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setProfilePhoto(String(reader.result || ''));
      setShowProfilePhoto(true);
    };
    reader.readAsDataURL(file);
  }

  function uploadProjectPhoto(id: string, file?: File) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setProjects((prev) =>
        prev.map((p) => (p.id === id ? { ...p, image: String(reader.result || '') } : p))
      );
    };
    reader.readAsDataURL(file);
  }

  function removeProjectPhoto(id: string) {
    setProjects((prev) => prev.map((p) => (p.id === id ? { ...p, image: '' } : p)));
  }

  const services = servicesText
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);

  function cleanPdfText(value: string): string {
    return value.replace(/[^\x20-\x7E\xA0-\xFF]/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function wrapPdfText(value: string, maxChars: number): string[] {
    const words = cleanPdfText(value).split(' ').filter(Boolean);
    const out: string[] = [];
    let line = '';
    for (const w of words) {
      if ((line ? `${line} ${w}` : w).length <= maxChars) {
        line = line ? `${line} ${w}` : w;
      } else {
        if (line) out.push(line);
        line = w;
      }
    }
    if (line) out.push(line);
    return out;
  }

  async function downloadPortfolioPdf() {
    setExportingPdf(true);
    try {
      const pdfDoc = await PDFDocument.create();
      const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
      const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);

      let page = pdfDoc.addPage([595, 842]);
      const W = 595;
      const H = 842;
      const M = 48;
      let y = H - 56;

      const ink = rgb(25 / 255, 52 / 255, 95 / 255);
      const muted = rgb(74 / 255, 93 / 255, 122 / 255);
      const electric = rgb(50 / 255, 104 / 255, 198 / 255);
      const silver = rgb(212 / 255, 226 / 255, 247 / 255);

      page.drawRectangle({ x: 0, y: H - 6, width: W, height: 6, color: electric });

      // Optional embedded profile photo on top-right
      let headerTextMaxWidth = W - M * 2;
      if (showProfilePhoto && profilePhoto) {
        const pngBytes = await imageUrlToPngBytes(profilePhoto);
        if (pngBytes) {
          const embedded = await pdfDoc.embedPng(pngBytes);
          const photoSize = 72;
          page.drawImage(embedded, {
            x: W - M - photoSize,
            y: H - 56 - photoSize + 10,
            width: photoSize,
            height: photoSize,
          });
          headerTextMaxWidth -= photoSize + 20;
        }
      }

      page.drawText('PROFESSIONAL PORTFOLIO', {
        x: M,
        y,
        size: 8.5,
        font: fontBold,
        color: electric,
      });
      y -= 28;

      page.drawText(cleanPdfText(name || 'Professional Portfolio').slice(0, headerTextMaxWidth / 10), {
        x: M,
        y,
        size: 24,
        font: fontBold,
        color: ink,
      });
      y -= 20;

      page.drawText(cleanPdfText(headline).slice(0, 62), {
        x: M,
        y,
        size: 12,
        font: fontRegular,
        color: muted,
      });
      y -= 18;

      page.drawText(cleanPdfText(`${city}  |  ${phone}`), {
        x: M,
        y,
        size: 10,
        font: fontBold,
        color: ink,
      });
      y -= 22;

      page.drawLine({ start: { x: M, y }, end: { x: W - M, y }, thickness: 1, color: silver });
      y -= 26;

      page.drawText('ABOUT', { x: M, y, size: 9, font: fontBold, color: muted });
      y -= 16;
      for (const line of wrapPdfText(bio, 84)) {
        page.drawText(line, { x: M, y, size: 10.5, font: fontRegular, color: ink });
        y -= 15;
      }
      y -= 14;

      if (services.length > 0) {
        page.drawText('SERVICES OFFERED', { x: M, y, size: 9, font: fontBold, color: muted });
        y -= 16;
        for (const svc of services) {
          page.drawText(`-  ${cleanPdfText(svc)}`, {
            x: M + 4,
            y,
            size: 10.5,
            font: fontRegular,
            color: ink,
          });
          y -= 15;
        }
        y -= 14;
      }

      if (projects.length > 0) {
        page.drawText('COMPLETED PROJECTS', { x: M, y, size: 9, font: fontBold, color: muted });
        y -= 18;

        for (const proj of projects) {
          if (y < 140) {
            page = pdfDoc.addPage([595, 842]);
            y = H - 56;
          }
          const hasImg = Boolean(proj.image);
          const summaryLines = wrapPdfText(proj.summary, hasImg ? 56 : 78);
          const boxHeight = Math.max(hasImg ? 78 : 48, 44 + summaryLines.length * 14);

          page.drawRectangle({
            x: M,
            y: y - boxHeight + 14,
            width: W - M * 2,
            height: boxHeight,
            borderColor: silver,
            borderWidth: 1,
            color: rgb(237 / 255, 243 / 255, 255 / 255),
          });

          let textOffsetX = M + 14;
          if (hasImg && proj.image) {
            const pBytes = await imageUrlToPngBytes(proj.image);
            if (pBytes) {
              const pImg = await pdfDoc.embedPng(pBytes);
              const thumbW = 86;
              const thumbH = boxHeight - 16;
              page.drawImage(pImg, {
                x: M + 10,
                y: y - boxHeight + 22,
                width: thumbW,
                height: thumbH,
              });
              textOffsetX = M + thumbW + 24;
            }
          }

          page.drawText(cleanPdfText(proj.title), {
            x: textOffsetX,
            y: y - 4,
            size: 12,
            font: fontBold,
            color: ink,
          });
          page.drawText(cleanPdfText(proj.location), {
            x: textOffsetX,
            y: y - 19,
            size: 9,
            font: fontBold,
            color: electric,
          });

          summaryLines.forEach((sl, sIdx) => {
            page.drawText(sl, {
              x: textOffsetX,
              y: y - 35 - sIdx * 14,
              size: 9.5,
              font: fontRegular,
              color: muted,
            });
          });

          y -= boxHeight + 14;
        }
      }

      const bytes = await pdfDoc.save();
      const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'pro'}-portfolio.pdf`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    } finally {
      setExportingPdf(false);
    }
  }

  function exportHtml() {
    const esc = (v: string) =>
      v
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    const safeImgSrc = (src: string) => {
      if (!src) return '';
      if (src.startsWith('data:image/') || src.startsWith('https://') || src.startsWith('http://')) {
        return esc(src);
      }
      if (typeof window !== 'undefined' && src.startsWith('/')) {
        return esc(`${window.location.origin}${src}`);
      }
      return '';
    };
    const safeAvatar = safeImgSrc(profilePhoto);
    const avatarTag =
      showProfilePhoto && safeAvatar
        ? `<img src="${safeAvatar}" alt="${esc(name)}" style="width:76px;height:76px;border-radius:16px;object-fit:cover;margin-bottom:12px;">`
        : '';
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>${esc(name)} | Portfolio</title>
<style>body{font-family:system-ui,sans-serif;max-width:860px;margin:40px auto;padding:0 20px;color:#1D1D1F;line-height:1.6}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:18px;margin-top:20px}
.card{border:1px solid #E5E5EA;border-radius:16px;overflow:hidden}.card img{width:100%;height:180px;object-fit:cover}
.card-body{padding:16px}.chips span{display:inline-block;background:#F5F5F7;padding:6px 12px;border-radius:99px;margin:4px 6px 4px 0;font-size:13px;font-weight:600}</style></head>
<body>${avatarTag}<h1>${esc(name)}</h1><p><strong>${esc(headline)}</strong> · ${esc(city)} · ${esc(phone)}</p><p>${esc(bio)}</p>
<h2>Services Offered</h2><div class="chips">${services.map((s) => `<span>${esc(s)}</span>`).join('')}</div>
<h2>Completed Projects</h2><div class="grid">${projects
      .map((p) => {
        const imgSrc = safeImgSrc(p.image || '');
        return `<div class="card">${imgSrc ? `<img src="${imgSrc}" alt="${esc(p.title)}">` : ''}<div class="card-body"><h3>${esc(p.title)}</h3><small>${esc(p.location)}</small><p>${esc(p.summary)}</p></div></div>`;
      })
      .join('')}</div></body></html>`;
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${name.toLowerCase().replace(/\s+/g, '-') || 'pro-portfolio'}.html`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <ToolShell
      title={tx('Blu Pro Portfolio Builder')}
      subtitle={tx('Upload your optional profile & project photos and export a clean portfolio PDF with zero extra page chrome.')}
      actions={
        <>
          {myProfile && (
            <button
              type="button"
              onClick={fillFromProfile}
              className="blu-btn-outline !py-1.5 !px-3 !text-xs"
            >
              <UserCheck className="h-3.5 w-3.5 text-blu-electric" aria-hidden="true" />
              {tx('Fill from Profile')}
            </button>
          )}
          <CloudSaveButton
            kind="business"
            title={tx('Portfolio: {0}', [name])}
            payload={{
              type: 'portfolio',
              name,
              headline,
              city,
              phone,
              profilePhoto: showProfilePhoto ? profilePhoto : '',
              bio,
              services,
              projects,
            }}
          />
          <a
            href={`https://wa.me/?text=${encodeURIComponent(
              `${name} · ${headline}\nArea: ${city}\nContact: ${phone}\n\nServices:\n${services.map((s) => `• ${s}`).join('\n')}${
                myProfile?.slug ? `\n\nFull BLU Profile: https://blu.lk/in/${myProfile.slug}` : ''
              }`
            )}`}
            target="_blank"
            rel="noreferrer"
            className="blu-btn-outline !py-1.5 !px-3 !text-xs"
          >
            <MessageCircle className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            {tx('WhatsApp')}
          </a>
          <button onClick={exportHtml} className="blu-btn-outline !py-1.5 !px-3 !text-xs">
            <Download className="h-3.5 w-3.5" />{' '}{tx('Export HTML')}
          </button>
          <button
            onClick={downloadPortfolioPdf}
            disabled={exportingPdf}
            className="blu-btn-primary !py-1.5 !px-3.5 !text-xs"
          >
            <FileDown className="h-3.5 w-3.5" />
            {exportingPdf ? tx('Generating PDF…') : tx('Download Portfolio PDF')}
          </button>
        </>
      }
    >
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Editor */}
        <div className="blu-card p-6 space-y-5 lg:col-span-5">
          <h2 className="font-display text-base font-semibold text-blu-ink">
            {tx('Profile & Projects')}
          </h2>

          {/* Optional Profile Photo Upload / Remove */}
          <div className="rounded-xl border border-blu-border bg-blu-iceSubtle p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                {showProfilePhoto && profilePhoto ? (
                  <img
                    src={profilePhoto}
                    alt={tx('Profile')}
                    className="h-12 w-12 rounded-xl object-cover ring-1 ring-black/10"
                  />
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-blu-inkMuted ring-1 ring-blu-border">
                    <User className="h-5 w-5" />
                  </div>
                )}
                <div>
                  <div className="text-xs font-semibold text-blu-ink">
                    {tx('Profile Photo')}{' '}<span className="font-normal text-blu-inkMuted">{tx('(Optional)')}</span>
                  </div>
                  <div className="text-[11px] text-blu-inkMuted">
                    {tx('Upload your headshot or business logo, or leave blank.')}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <label className="cursor-pointer inline-flex items-center gap-1.5 rounded-full bg-blu-charcoal px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-black">
                <Upload className="h-3.5 w-3.5" />
                {profilePhoto ? tx('Change Photo') : tx('Upload Photo')}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => uploadProfilePhoto(e.target.files?.[0])}
                />
              </label>

              {profilePhoto && (
                <>
                  <button
                    type="button"
                    onClick={() => setShowProfilePhoto((v) => !v)}
                    className="rounded-full border border-blu-borderStrong bg-white px-3 py-1.5 text-xs font-semibold text-blu-ink hover:border-blu-ink"
                  >
                    {showProfilePhoto ? tx('Hide Photo') : tx('Show Photo')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setProfilePhoto('')}
                    className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-white px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                  >
                    <X className="h-3 w-3" />{' '}{tx('Remove')}
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-blu-ink">{tx('Name / Crew')}</label>
              <input value={name} onChange={(e) => setName(e.target.value)} className="blu-input mt-1" />
            </div>
            <div>
              <label className="text-xs font-semibold text-blu-ink">{tx('City / Area')}</label>
              <input value={city} onChange={(e) => setCity(e.target.value)} className="blu-input mt-1" />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-blu-ink">{tx('Headline')}</label>
              <input value={headline} onChange={(e) => setHeadline(e.target.value)} className="blu-input mt-1" />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-blu-ink">{tx('Phone / WhatsApp')}</label>
              <input value={phone} onChange={(e) => setPhone(e.target.value)} className="blu-input mt-1" />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-blu-ink">{tx('About / Experience')}</label>
              <textarea rows={3} value={bio} onChange={(e) => setBio(e.target.value)} className="blu-input mt-1 text-xs" />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-blu-ink">{tx('Services (one per line)')}</label>
              <textarea rows={3} value={servicesText} onChange={(e) => setServicesText(e.target.value)} className="blu-input mt-1 text-xs" />
            </div>
          </div>

          <div className="border-t border-blu-border pt-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-blu-inkMuted">
                {tx('Completed Projects ({0})', [projects.length])}
              </span>
              <button
                type="button"
                onClick={() =>
                  setProjects((p) => [
                    ...p,
                    {
                      id: `p${Date.now()}`,
                      title: tx('New Project'),
                      location: city,
                      summary: tx('Scope and results.'),
                      image: '',
                    },
                  ])
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-blu-electric"
              >
                <Plus className="h-3.5 w-3.5" />{' '}{tx('Add Project')}
              </button>
            </div>

            <div className="mt-3 space-y-3">
              {projects.map((p) => (
                <div key={p.id} className="rounded-xl border border-blu-border bg-blu-iceSubtle p-3.5 space-y-2.5">
                  <div className="flex gap-2">
                    <input
                      value={p.title}
                      onChange={(e) =>
                        setProjects((prev) =>
                          prev.map((x) => (x.id === p.id ? { ...x, title: e.target.value } : x))
                        )
                      }
                      className="blu-input !py-1.5 text-xs flex-1"
                    />
                    <button
                      type="button"
                      onClick={() => setProjects((prev) => prev.filter((x) => x.id !== p.id))}
                      className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg"
                      title={tx('Delete project')}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      value={p.location}
                      onChange={(e) =>
                        setProjects((prev) =>
                          prev.map((x) => (x.id === p.id ? { ...x, location: e.target.value } : x))
                        )
                      }
                      placeholder={tx('Location')}
                      className="blu-input !py-1.5 text-xs flex-1 min-w-[140px]"
                    />
                    <label className="cursor-pointer inline-flex items-center gap-1 rounded-full border border-blu-borderStrong bg-white px-3 py-1.5 text-xs font-semibold text-blu-ink hover:border-blu-ink">
                      <Upload className="h-3 w-3" /> {p.image ? tx('Change Photo') : tx('Add Photo')}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => uploadProjectPhoto(p.id, e.target.files?.[0])}
                      />
                    </label>
                    {p.image && (
                      <button
                        type="button"
                        onClick={() => removeProjectPhoto(p.id)}
                        className="inline-flex items-center gap-1 rounded-full border border-blu-borderStrong bg-white px-2.5 py-1.5 text-xs font-semibold text-blu-inkMuted hover:border-rose-200 hover:text-rose-600"
                        title={tx('Remove project photo (optional)')}
                      >
                        <ImageOff className="h-3 w-3" />{' '}{tx('No Photo')}
                      </button>
                    )}
                  </div>

                  <textarea
                    rows={2}
                    value={p.summary}
                    onChange={(e) =>
                      setProjects((prev) =>
                        prev.map((x) => (x.id === p.id ? { ...x, summary: e.target.value } : x))
                      )
                    }
                    className="blu-input !py-1.5 text-xs"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Live Portfolio Preview */}
        <div className="blu-card p-8 lg:col-span-7 bg-white">
          <div className="flex flex-wrap items-start justify-between gap-6 border-b border-blu-border pb-6">
            <div className="flex-1 min-w-0">
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-blu-electric">
                {tx('Professional Portfolio')}
              </span>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em] text-blu-ink">
                {name}
              </h2>
              <p className="mt-1 text-base text-blu-inkMuted">{headline}</p>
              <div className="mt-3 flex flex-wrap gap-4 text-xs text-blu-inkMuted">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-blu-electric" /> {city}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Phone className="h-3.5 w-3.5 text-blu-electric" /> {phone}
                </span>
              </div>
            </div>

            {showProfilePhoto && profilePhoto && (
              <img
                src={profilePhoto}
                alt={name}
                className="h-24 w-24 shrink-0 rounded-2xl object-cover ring-1 ring-black/10"
              />
            )}
          </div>

          <div className="mt-6">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-blu-inkMuted">
              {tx('About')}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-blu-ink">{bio}</p>
          </div>

          {services.length > 0 && (
            <div className="mt-6">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-blu-inkMuted">
                {tx('Services Offered')}
              </h3>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {services.map((s) => (
                  <span
                    key={s}
                    className="rounded-full bg-blu-iceSubtle px-3.5 py-1.5 text-xs font-semibold text-blu-ink"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="mt-8">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-blu-inkMuted">
              {tx('Completed Work')}
            </h3>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              {projects.map((p) => (
                <div
                  key={p.id}
                  className="overflow-hidden rounded-2xl border border-blu-border bg-blu-iceSubtle/40"
                >
                  {p.image && (
                    <div className="aspect-[16/10] bg-blu-iceSubtle">
                      <img src={p.image} alt={p.title} className="h-full w-full object-cover" />
                    </div>
                  )}
                  <div className="p-4">
                    <div className="font-display text-sm font-semibold text-blu-ink">
                      {p.title}
                    </div>
                    <div className="text-xs font-medium text-blu-electric">{p.location}</div>
                    <p className="mt-1.5 text-xs leading-relaxed text-blu-inkMuted">{p.summary}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </ToolShell>
  );
}
