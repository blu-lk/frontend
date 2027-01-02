'use client';

import { useEffect, useState } from 'react';
import { useT } from '@/lib/i18n';
import Link from 'next/link';
import { BluLogo } from '@/components/brand/BluLogo';
import QRCode from 'qrcode';
import {
  ArrowRight,
  BadgeCheck,
  Briefcase,
  CheckCircle2,
  Copy,
  FileText,
  Globe,
  Lock,
  MapPin,
  QrCode,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';

type ShowcaseTab = 'profile' | 'card' | 'careers';
type CardTheme = 'charcoal' | 'cobalt' | 'alabaster';

const TABS: { id: ShowcaseTab; code: string; label: string; caption: string }[] = [
  {
    id: 'profile',
    code: '01',
    label: 'Blu Profile',
    caption: 'Permanent public URL with NVQ & work history',
  },
  {
    id: 'card',
    code: '02',
    label: 'Digital Blu Card',
    caption: 'Live QR code, vCard & WhatsApp sharing',
  },
  {
    id: 'careers',
    code: '03',
    label: 'One-Tap Apply',
    caption: 'Privacy-safe snapshots for domestic careers',
  },
];

const HANDLE_PRESETS = [
  { handle: 'ruwan-electrical', name: 'Ruwan Bandara', trade: 'NVQ L4 Industrial & 3-Phase Electrician', district: 'Colombo' },
  { handle: 'amila-hvac', name: 'Amila Jayasinghe', trade: 'Commercial VRF & Inverter HVAC Technician', district: 'Gampaha' },
  { handle: 'nimal-solar', name: 'Nimal Perera', trade: 'Grid-Tied & Hybrid Solar PV Installer', district: 'Kandy' },
];

function sanitizeHandle(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9-\s]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 36);
}

function titleCaseFromHandle(slug: string): string {
  const preset = HANDLE_PRESETS.find((p) => p.handle === slug);
  if (preset) return preset.name;
  return slug
    .split('-')
    .filter(Boolean)
    .slice(0, 3)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ') || 'Your Full Name';
}

export function BluIdentityShowcase() {
  const tx = useT();
  const [activeTab, setActiveTab] = useState<ShowcaseTab>('profile');
  const [cardTheme, setCardTheme] = useState<CardTheme>('charcoal');
  const [rawHandle, setRawHandle] = useState('ruwan-electrical');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);

  const normalizedSlug = sanitizeHandle(rawHandle) || 'your-handle';
  const handleValid = normalizedSlug.length >= 3 && /^[a-z0-9][a-z0-9-]{1,34}[a-z0-9]$/.test(normalizedSlug);
  const presetMatch = HANDLE_PRESETS.find((p) => p.handle === normalizedSlug);
  const displayName = titleCaseFromHandle(normalizedSlug);
  const displayHeadline = presetMatch?.trade || 'Skilled Technical Professional · Sri Lanka';
  const displayDistrict = presetMatch?.district || 'Colombo';
  const canonicalUrl = `https://blu.lk/in/${normalizedSlug}`;
  const initials = displayName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  useEffect(() => {
    let cancelled = false;
    QRCode.toDataURL(canonicalUrl, {
      width: 180,
      margin: 1,
      color: { dark: '#19345F', light: '#FFFFFF' },
    })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl('');
      });
    return () => {
      cancelled = true;
    };
  }, [canonicalUrl]);

  function copyPreviewUrl() {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(canonicalUrl).catch(() => {});
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  }

  function handleTabKeyDown(e: React.KeyboardEvent<HTMLButtonElement>, index: number) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault();
      const next = TABS[(index + 1) % TABS.length];
      setActiveTab(next.id);
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const prev = TABS[(index - 1 + TABS.length) % TABS.length];
      setActiveTab(prev.id);
    } else if (e.key === 'Home') {
      e.preventDefault();
      setActiveTab(TABS[0].id);
    } else if (e.key === 'End') {
      e.preventDefault();
      setActiveTab(TABS[TABS.length - 1].id);
    }
  }

  return (
    <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-14">
      {/* Left: Architectural Copy, Live URL Handle Builder & Tab Switcher */}
      <div className="min-w-0 lg:col-span-5">
        <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-blu-sky">
          <span className="h-2 w-2 rounded-full bg-blu-electric" aria-hidden="true" />
          {tx('Live URL Handle Preview')}
        </p>
        <h2 className="mt-4 font-display text-3xl font-extrabold leading-[1.06] tracking-[-0.035em] text-white sm:text-5xl">
          {tx('Try your permanent blu.lk/in/ handle live.')}
        </h2>
        <p className="mt-4 text-base leading-[1.7] text-blu-darkSecondary sm:text-[17px]">
          {tx('Type your name or trade below to see how your permanent Blu URL, live scannable QR Blu Card, and one-tap application snapshot work together.')}
        </p>

        {/* Interactive Handle Input Box */}
        <div className="mt-7 rounded-2xl border border-white/[0.15] bg-blu-charcoal3 p-4 sm:p-5">
          <label
            htmlFor="live-blu-handle-input"
            className="flex items-center justify-between text-xs font-bold uppercase tracking-[0.14em] text-blu-sky"
          >
            <span>{tx('Customize Preview Handle')}</span>
            <span className={handleValid ? 'text-emerald-400' : 'text-amber-300'}>
              {handleValid ? tx('Valid format') : tx('Min 3 chars')}
            </span>
          </label>
          <div className="mt-2.5 flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="flex min-w-0 flex-1 items-center rounded-xl border border-white/15 bg-blu-charcoal px-3.5 py-3 transition-[border-color,box-shadow] duration-150 focus-within:border-blu-sky focus-within:ring-2 focus-within:ring-blu-sky/30">
              <span translate="no" className="shrink-0 font-mono text-sm font-semibold text-blu-darkMuted">
                {tx('blu.lk/in/')}
              </span>
              <input
                id="live-blu-handle-input"
                name="preview_handle"
                type="text"
                autoComplete="off"
                spellCheck={false}
                value={rawHandle}
                onChange={(e) => setRawHandle(e.target.value)}
                placeholder="your-name-trade"
                className="min-w-0 flex-1 bg-transparent font-mono text-sm font-bold text-white placeholder:text-blu-darkMuted focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={copyPreviewUrl}
              className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-blu-charcoal px-4 text-xs font-semibold text-white transition-[border-color,background-color,transform] duration-150 hover:border-white/40 active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-sky"
              aria-label={tx('Copy preview URL')}
            >
              <Copy className="h-3.5 w-3.5 text-blu-sky" aria-hidden="true" />
              <span aria-live="polite">{copied ? tx('Copied') : tx('Copy')}</span>
            </button>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="text-xs text-blu-darkMuted">{tx('Try:')}</span>
            {HANDLE_PRESETS.map((p) => (
              <button
                key={p.handle}
                type="button"
                aria-pressed={normalizedSlug === p.handle}
                onClick={() => setRawHandle(p.handle)}
                className={`rounded-full px-3 py-1 font-mono text-xs font-semibold transition-[background-color,color,transform] duration-150 active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-sky ${
                  normalizedSlug === p.handle
                    ? 'bg-blu-electric text-white'
                    : 'bg-blu-charcoal text-blu-darkSecondary hover:text-white'
                }`}
              >
                {p.handle}
              </button>
            ))}
          </div>
        </div>

        {/* Interactive Tab Selector */}
        <div className="mt-6 space-y-2.5" role="tablist" aria-label={tx('Blu platform previews')}>
          {TABS.map((item, idx) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`showcase-tab-${item.id}`}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls="showcase-tabpanel"
                onClick={() => setActiveTab(item.id)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
                className={`group flex w-full items-start gap-4 rounded-2xl border px-5 py-4 text-left transition-[border-color,background-color,color,transform] duration-150 active:scale-[0.985] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-sky ${
                  active
                    ? 'border-blu-electric bg-blu-charcoal3 text-white'
                    : 'border-white/[0.1] bg-blu-charcoal2/80 text-blu-darkSecondary hover:border-white/25 hover:text-white'
                }`}
              >
                <span
                  className={`mt-0.5 font-mono text-sm font-bold tabular-nums ${
                    active ? 'text-blu-sky' : 'text-blu-darkMuted'
                  }`}
                >
                  {item.code}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-base font-extrabold text-white">{tx(item.label)}</p>
                  <p className="mt-0.5 text-sm text-blu-darkSecondary">{tx(item.caption)}</p>
                </div>
                <ArrowRight
                  className={`mt-1 h-4 w-4 shrink-0 transition-[transform,color] duration-150 motion-reduce:transform-none ${
                    active
                      ? 'translate-x-0.5 text-blu-electric'
                      : 'text-white/25 group-hover:text-white/70'
                  }`}
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-3.5">
          <Link
            href={presetMatch ? '/sign-up' : `/sign-up?handle=${encodeURIComponent(normalizedSlug)}`}
            className="inline-flex min-h-[52px] items-center gap-2 rounded-full bg-blu-electric px-7 py-3.5 text-base font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-blu-electricHover active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-sky focus-visible:ring-offset-2 focus-visible:ring-offset-blu-charcoal"
          >
            {presetMatch
              ? tx('Create your own')
              : tx('Create your own · blu.lk/in/{0}', [normalizedSlug])}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Right: Charcoal Architectural Live Preview Window */}
      <div className="min-w-0 lg:col-span-7">
        <div className="overflow-hidden rounded-3xl border border-white/[0.14] bg-blu-charcoal3 shadow-[0_32px_80px_-28px_rgba(0,0,0,0.75)]">
          {/* Browser Chrome Header showing Live Handle */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.1] bg-blu-charcoal px-5 py-4">
            <div className="flex items-center gap-2" aria-hidden="true">
              <span className="h-3 w-3 rounded-full bg-white/20" />
              <span className="h-3 w-3 rounded-full bg-white/20" />
              <span className="h-3 w-3 rounded-full bg-blu-electric" />
            </div>
            <div className="flex min-w-0 max-w-full items-center gap-2 rounded-lg border border-white/[0.1] bg-blu-charcoal3 px-3.5 py-1.5 font-mono text-xs text-white">
              <Globe className="h-3.5 w-3.5 shrink-0 text-blu-sky" aria-hidden="true" />
              <span translate="no" className="truncate">
                {activeTab === 'profile' && `blu.lk/in/${normalizedSlug}`}
                {activeTab === 'card' && `blu.lk/in/${normalizedSlug}/card`}
                {activeTab === 'careers' && `blu.lk/jobs/apply · ${normalizedSlug}`}
              </span>
            </div>
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-blu-sky">
              {tx('Live Preview')}
            </span>
          </div>

          {/* Interactive Window Body */}
          <div
            id="showcase-tabpanel"
            role="tabpanel"
            aria-labelledby={`showcase-tab-${activeTab}`}
            key={activeTab}
            className="blu-panel-swap p-6 sm:p-8"
          >
            {activeTab === 'profile' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/[0.1] pb-6">
                  <div className="flex min-w-0 items-center gap-4">
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-blu-electric/20 font-display text-xl font-extrabold text-blu-sky">
                      {initials}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-display text-2xl font-extrabold text-white">
                          {tx(displayName)}
                        </p>
                        <span className="inline-flex items-center gap-1 rounded-full bg-blu-electric/25 px-3 py-1 text-xs font-bold text-blu-sky">
                          <BadgeCheck className="h-3.5 w-3.5" />
                          {tx('Identity Verified')}
                        </span>
                      </div>
                      <p className="mt-1 text-base text-blu-darkSecondary">{tx(displayHeadline)}</p>
                      <p className="mt-1.5 inline-flex items-center gap-1.5 text-sm text-blu-darkMuted">
                        <MapPin className="h-4 w-4 text-blu-electric" />
                        {tx('{0} District · English, සිංහල & தமிழ்', [tx(displayDistrict)])}
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3.5 py-1.5 text-xs font-bold text-emerald-300">
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                    {tx('Open to Work')}
                  </span>
                </div>

                {/* Live Canonical URL + Real Scannable QR Preview Strip */}
                <div className="flex flex-col justify-between gap-4 rounded-2xl border border-white/[0.1] bg-blu-charcoal p-5 sm:flex-row sm:items-center">
                  <div className="min-w-0">
                    <p className="text-xs font-bold uppercase tracking-[0.14em] text-blu-sky">
                      {tx('Your Shareable Public Profile URL')}
                    </p>
                    <p className="mt-1.5 break-all font-mono text-base font-bold text-white">
                      {canonicalUrl}
                    </p>
                    <p className="mt-1 text-xs text-blu-darkMuted">
                      {tx('Works on WhatsApp previews, Google Search, printed cards, and PDF CVs.')}
                    </p>
                  </div>
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-1.5">
                    {qrDataUrl ? (
                      <img
                        src={qrDataUrl}
                        alt={tx('QR code for {0}', [canonicalUrl])}
                        width={80}
                        height={80}
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <QrCode className="h-12 w-12 text-blu-ink" aria-hidden="true" />
                    )}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl border border-white/[0.1] bg-blu-charcoal p-5">
                    <p className="text-xs font-bold uppercase tracking-[0.14em] text-blu-sky">
                      {tx('Verified Credentials')}
                    </p>
                    <div className="mt-3.5 space-y-2.5 text-sm">
                      <div className="flex items-center justify-between gap-2 text-white">
                        <span>{tx('NVQ Level 4 Trade Cert')}</span>
                        <span className="font-bold text-emerald-300">{tx('Verified')}</span>
                      </div>
                      <div className="flex items-center justify-between gap-2 text-blu-darkSecondary">
                        <span>{tx('Employer Affiliation')}</span>
                        <span className="font-bold text-emerald-300">{tx('Confirmed')}</span>
                      </div>
                      <div className="flex items-center justify-between gap-2 text-blu-darkSecondary">
                        <span>{tx('Additional Skills')}</span>
                        <span className="text-blu-darkMuted">{tx('Self-Declared')}</span>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-white/[0.1] bg-blu-charcoal p-5">
                    <p className="text-xs font-bold uppercase tracking-[0.14em] text-blu-sky">
                      {tx('Included Automatically')}
                    </p>
                    <ul className="mt-3.5 space-y-2.5 text-sm text-blu-darkSecondary">
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-blu-electric" />
                        {tx('Before & After gallery (EXIF stripped)')}
                      </li>
                      <li className="flex items-center gap-2">
                        <FileText className="h-4 w-4 shrink-0 text-blu-electric" />
                        {tx('Instant multilingual A4 PDF CV')}
                      </li>
                      <li className="flex items-center gap-2">
                        <ShieldCheck className="h-4 w-4 shrink-0 text-blu-electric" />
                        {tx('Private until explicit opt-in')}
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'card' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-blu-darkSecondary">{tx('Live Card Theme Switcher')}</p>
                  <div className="inline-flex rounded-full border border-white/15 bg-blu-charcoal p-1 text-xs font-bold">
                    {(['charcoal', 'cobalt', 'alabaster'] as CardTheme[]).map((t) => (
                      <button
                        key={t}
                        type="button"
                        aria-pressed={cardTheme === t}
                        onClick={() => setCardTheme(t)}
                        className={`rounded-full px-3.5 py-1.5 capitalize transition-[background-color,color,transform] duration-150 active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-sky ${
                          cardTheme === t
                            ? 'bg-blu-electric text-white'
                            : 'text-blu-darkSecondary hover:text-white'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                <div
                  className={`rounded-2xl border p-6 sm:p-7 transition-[background-color,border-color,color] duration-200 ${
                    cardTheme === 'charcoal'
                      ? 'border-white/15 bg-blu-charcoal text-white'
                      : cardTheme === 'cobalt'
                        ? 'border-blu-sky/50 bg-blu-electric text-white'
                        : 'border-blu-border bg-blu-warm text-blu-ink'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <BluLogo
                        variant="mark"
                        theme={cardTheme === 'alabaster' ? 'light' : 'dark'}
                        size="sm"
                      />
                      <span
                        className={`text-xs font-bold uppercase tracking-[0.18em] ${
                          cardTheme === 'alabaster' ? 'text-blu-electric' : 'text-blu-iceInk'
                        }`}
                      >
                        {tx('Blu Card')}
                      </span>
                    </div>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        cardTheme === 'alabaster'
                          ? 'bg-blu-charcoal2 text-white'
                          : 'bg-white/15 text-white'
                      }`}
                    >
                      {tx('vCard + QR + WhatsApp')}
                    </span>
                  </div>

                  <div className="mt-7 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                    <div className="min-w-0">
                      <p className="font-display text-2xl font-extrabold sm:text-3xl">
                        {tx(displayName)}
                      </p>
                      <p
                        className={`mt-1.5 text-sm ${
                          cardTheme === 'alabaster' ? 'text-blu-inkSecondary' : 'text-white/85'
                        }`}
                      >
                        {tx(displayHeadline)} · {tx(displayDistrict)}
                      </p>
                      <p className="mt-4 break-all font-mono text-sm font-bold">
                        blu.lk/in/{normalizedSlug}
                      </p>
                    </div>
                    <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-1.5 shadow-sm">
                      {qrDataUrl ? (
                        <img
                          src={qrDataUrl}
                          alt={tx('QR code for {0}', [canonicalUrl])}
                          className="h-full w-full object-contain"
                        />
                      ) : (
                        <QrCode className="h-12 w-12 text-blu-ink" />
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2.5 text-center text-sm font-semibold text-blu-border sm:grid-cols-3">
                  <div className="rounded-xl border border-white/[0.1] bg-blu-charcoal py-3">
                    {tx('Save .VCF Contact')}
                  </div>
                  <div className="rounded-xl border border-white/[0.1] bg-blu-charcoal py-3">
                    {tx('Share on WhatsApp')}
                  </div>
                  <div className="rounded-xl border border-white/[0.1] bg-blu-charcoal py-3">
                    {tx('Print PDF Card')}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'careers' && (
              <div className="space-y-5">
                <div className="flex items-start justify-between gap-3 border-b border-white/[0.1] pb-5">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.14em] text-blu-sky">
                      {tx('One-Tap Domestic Application · blu.lk/in/{0}', [normalizedSlug])}
                    </p>
                    <p className="mt-1.5 font-display text-xl font-extrabold text-white">
                      {tx('Senior 3-Phase Electrical Technician')}
                    </p>
                    <p className="mt-1 text-sm text-blu-darkSecondary">
                      {tx('Verified Sri Lankan Engineering Employer · {0} · Full-Time', [tx(displayDistrict)])}
                    </p>
                  </div>
                  <Briefcase className="h-6 w-6 shrink-0 text-blu-electric" />
                </div>

                <div className="space-y-3 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.1] bg-blu-charcoal px-4 py-3.5 text-white">
                    <span className="inline-flex items-center gap-2.5">
                      <UserCheck className="h-4 w-4 shrink-0 text-emerald-400" />
                      {tx('Permitted Profile, Skills, NVQ & Portfolio')}
                    </span>
                    <span className="font-bold text-emerald-300">{tx('Included')}</span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.1] bg-blu-charcoal px-4 py-3.5 text-blu-darkSecondary">
                    <span className="inline-flex items-center gap-2.5">
                      <Lock className="h-4 w-4 shrink-0 text-blu-sky" />
                      {tx('Private NIC Scans, Selfies & KYC Files')}
                    </span>
                    <span className="font-bold text-blu-sky">{tx('Never Shared')}</span>
                  </div>
                </div>

                <p className="rounded-xl border border-blu-electric/35 bg-blu-electric/15 px-5 py-4 text-sm leading-relaxed text-blu-iceInk">
                  {tx('Blu saves a copy of {0} when you apply, so later profile edits never change past applications.', [`blu.lk/in/${normalizedSlug}`])}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
