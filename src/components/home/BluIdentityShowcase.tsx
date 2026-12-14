'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BadgeCheck,
  Briefcase,
  CheckCircle2,
  FileText,
  Lock,
  MapPin,
  QrCode,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';

type ShowcaseTab = 'profile' | 'card' | 'careers';
type CardTheme = 'graphite' | 'cobalt' | 'alabaster';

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
    caption: 'QR, vCard & WhatsApp sharing synced live',
  },
  {
    id: 'careers',
    code: '03',
    label: 'One-Tap Apply',
    caption: 'Privacy-safe snapshots for domestic careers',
  },
];

export function BluIdentityShowcase() {
  const [activeTab, setActiveTab] = useState<ShowcaseTab>('profile');
  const [cardTheme, setCardTheme] = useState<CardTheme>('graphite');

  return (
    <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-14">
      {/* Left: Architectural Copy & Tab Switcher */}
      <div className="lg:col-span-5">
        <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#60A5FA]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#0055FF]" />
          One Identity · Every Channel
        </p>
        <h2 className="mt-4 font-display text-3xl font-extrabold leading-[1.06] tracking-[-0.035em] text-white sm:text-4xl lg:text-[44px]">
          Everything a skilled career runs on.
        </h2>
        <p className="mt-4 text-[15.5px] leading-[1.7] text-[#A1A7B3]">
          Update your profile once. Your public portfolio, QR Blu Card, multilingual PDF CV, and
          one-tap job applications stay synchronized automatically while you control privacy.
        </p>

        {/* Interactive Tab Selector */}
        <div className="mt-8 space-y-2.5" role="tablist" aria-label="Blu platform previews">
          {TABS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(item.id)}
                className={`group flex w-full items-start gap-4 rounded-xl border px-4 py-3.5 text-left transition ${
                  active
                    ? 'border-[#0055FF] bg-[#181C24] text-white'
                    : 'border-white/[0.08] bg-white/[0.02] text-[#A1A7B3] hover:border-white/20 hover:text-white'
                }`}
              >
                <span
                  className={`mt-0.5 font-mono text-xs font-bold ${
                    active ? 'text-[#60A5FA]' : 'text-[#6E7685]'
                  }`}
                >
                  {item.code}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-sm font-bold text-white">{item.label}</p>
                  <p className="mt-0.5 text-xs text-[#9CA3AF]">{item.caption}</p>
                </div>
                <ArrowRight
                  className={`mt-1 h-4 w-4 shrink-0 transition ${
                    active ? 'translate-x-0.5 text-[#0055FF]' : 'text-white/20 group-hover:text-white/60'
                  }`}
                />
              </button>
            );
          })}
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link
            href="/sign-up"
            className="inline-flex items-center gap-2 rounded-full bg-[#0055FF] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#1A6BFF]"
          >
            Claim Your blu.lk/in/ URL
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/onboarding"
            className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-3 text-sm font-semibold text-white transition hover:border-white"
          >
            Preview Onboarding
          </Link>
        </div>
      </div>

      {/* Right: NestJS-Style Dark Architectural Preview Window */}
      <div className="lg:col-span-7">
        <div className="overflow-hidden rounded-2xl border border-white/[0.12] bg-[#161922] shadow-[0_32px_80px_-28px_rgba(0,0,0,0.75)]">
          {/* Window Chrome Header */}
          <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#111318] px-5 py-3.5">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
              <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#0055FF]" />
            </div>
            <div className="rounded-md border border-white/[0.08] bg-[#181C24] px-3 py-1 font-mono text-[11px] text-[#B4BAC6]">
              {activeTab === 'profile' && 'blu.lk/in/your-handle'}
              {activeTab === 'card' && 'blu.lk/in/your-handle/card'}
              {activeTab === 'careers' && 'blu.lk/jobs/apply · Snapshot Preview'}
            </div>
            <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#60A5FA]">
              Specimen
            </span>
          </div>

          {/* Interactive Window Body */}
          <div className="p-6 sm:p-8">
            {activeTab === 'profile' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/[0.08] pb-6">
                  <div className="flex items-center gap-4">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/15 bg-[#0055FF]/15 font-display text-lg font-extrabold text-[#93B5FF]">
                      IN
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-display text-xl font-bold text-white">Your Full Name</p>
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#0055FF]/20 px-2.5 py-0.5 text-[11px] font-semibold text-[#93B5FF]">
                          <BadgeCheck className="h-3.5 w-3.5" />
                          Identity Verified
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-[#B4BAC6]">
                        NVQ Level 4 Industrial &amp; 3-Phase Electrical Technician
                      </p>
                      <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-[#8C94A3]">
                        <MapPin className="h-3.5 w-3.5 text-[#0055FF]" />
                        Colombo District · English, සිංහල &amp; தமிழ்
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    Open to Work
                  </span>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl border border-white/[0.08] bg-[#111318] p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#60A5FA]">
                      Verified Credentials
                    </p>
                    <div className="mt-3 space-y-2.5 text-xs">
                      <div className="flex items-center justify-between text-white">
                        <span>NVQ Level 4 Electrical</span>
                        <span className="font-semibold text-emerald-300">Verified</span>
                      </div>
                      <div className="flex items-center justify-between text-[#B4BAC6]">
                        <span>Employer Affiliation</span>
                        <span className="font-semibold text-emerald-300">Confirmed</span>
                      </div>
                      <div className="flex items-center justify-between text-[#B4BAC6]">
                        <span>Additional Trade Skills</span>
                        <span className="text-[#8C94A3]">Self-Declared</span>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl border border-white/[0.08] bg-[#111318] p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#60A5FA]">
                      Proof of Work &amp; Exports
                    </p>
                    <ul className="mt-3 space-y-2 text-xs text-[#D1D5DB]">
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#0055FF]" />
                        Before &amp; After site project gallery (EXIF stripped)
                      </li>
                      <li className="flex items-center gap-2">
                        <FileText className="h-3.5 w-3.5 text-[#0055FF]" />
                        Instant multilingual A4 PDF CV download
                      </li>
                      <li className="flex items-center gap-2">
                        <ShieldCheck className="h-3.5 w-3.5 text-[#0055FF]" />
                        Explicit opt-in visibility &amp; instant unpublish
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'card' && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-[#B4BAC6]">Live Card Theme Switcher</p>
                  <div className="inline-flex rounded-full border border-white/10 bg-[#111318] p-1 text-[11px] font-semibold">
                    {(['graphite', 'cobalt', 'alabaster'] as CardTheme[]).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setCardTheme(t)}
                        className={`rounded-full px-3 py-1 capitalize transition ${
                          cardTheme === t
                            ? 'bg-[#0055FF] text-white'
                            : 'text-[#9CA3AF] hover:text-white'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                <div
                  className={`rounded-2xl border p-6 transition-colors ${
                    cardTheme === 'graphite'
                      ? 'border-white/15 bg-[#111318] text-white'
                      : cardTheme === 'cobalt'
                        ? 'border-[#3B82F6] bg-[#0055FF] text-white'
                        : 'border-[#E5E7EB] bg-[#F7F6F2] text-[#111318]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <img src="/images/blu-logo.png" alt="Blu" className="h-6 w-6 rounded-full" />
                      <span
                        className={`text-[11px] font-bold uppercase tracking-[0.18em] ${
                          cardTheme === 'alabaster' ? 'text-[#0055FF]' : 'text-white/80'
                        }`}
                      >
                        Blu Card
                      </span>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                        cardTheme === 'alabaster'
                          ? 'bg-[#111318] text-white'
                          : 'bg-white/15 text-white'
                      }`}
                    >
                      vCard + QR + WhatsApp
                    </span>
                  </div>

                  <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
                    <div>
                      <p className="font-display text-2xl font-extrabold">Your Full Name</p>
                      <p
                        className={`mt-1 text-xs ${
                          cardTheme === 'alabaster' ? 'text-[#525866]' : 'text-white/80'
                        }`}
                      >
                        Primary Trade · District · NVQ Status
                      </p>
                      <p className="mt-4 font-mono text-xs font-semibold">
                        blu.lk/in/your-handle
                      </p>
                    </div>
                    <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-white text-[#111318] shadow-sm">
                      <QrCode className="h-10 w-10" />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center text-[11px] font-semibold text-[#D1D5DB]">
                  <div className="rounded-lg border border-white/[0.08] bg-[#111318] py-2.5">
                    Save .VCF Contact
                  </div>
                  <div className="rounded-lg border border-white/[0.08] bg-[#111318] py-2.5">
                    Share on WhatsApp
                  </div>
                  <div className="rounded-lg border border-white/[0.08] bg-[#111318] py-2.5">
                    Print PDF Card
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'careers' && (
              <div className="space-y-5">
                <div className="flex items-start justify-between gap-3 border-b border-white/[0.08] pb-5">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#60A5FA]">
                      One-Tap Domestic Application
                    </p>
                    <p className="mt-1 font-display text-lg font-bold text-white">
                      Senior 3-Phase Electrical Technician
                    </p>
                    <p className="mt-0.5 text-xs text-[#9CA3AF]">
                      Verified Sri Lankan Engineering Employer · Colombo District · Full-Time
                    </p>
                  </div>
                  <Briefcase className="h-5 w-5 shrink-0 text-[#0055FF]" />
                </div>

                <div className="space-y-2.5 text-xs">
                  <div className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#111318] px-4 py-3 text-white">
                    <span className="inline-flex items-center gap-2">
                      <UserCheck className="h-4 w-4 text-emerald-400" />
                      Permitted Profile, Skills, NVQ &amp; Selected Portfolio
                    </span>
                    <span className="font-semibold text-emerald-300">Included</span>
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#111318] px-4 py-3 text-[#B4BAC6]">
                    <span className="inline-flex items-center gap-2">
                      <Lock className="h-4 w-4 text-[#60A5FA]" />
                      Private NIC Scans, Selfies &amp; KYC Vault Files
                    </span>
                    <span className="font-semibold text-[#93B5FF]">Never Shared</span>
                  </div>
                </div>

                <p className="rounded-xl border border-[#0055FF]/30 bg-[#0055FF]/10 px-4 py-3 text-xs leading-relaxed text-[#CBD5E1]">
                  Blu freezes an immutable snapshot when you apply so later profile updates never
                  silently alter your submitted application history.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
