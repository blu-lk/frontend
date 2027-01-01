'use client';

import { useEffect, useState } from 'react';
import { useT } from '@/lib/i18n';
import {
  BadgeCheck,
  Check,
  Copy,
  Download,
  ExternalLink,
  Image as ImageIcon,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  QrCode,
  UserPlus,
} from 'lucide-react';
import { resolveMediaUrl } from '@/lib/api';
import { BluLogo } from '@/components/brand/BluLogo';
import {
  buildWhatsAppShareUrl,
  downloadBluCardPdf,
  downloadBluCardPng,
  downloadQrPng,
  downloadVCard,
  generateQrDataUrl,
} from '@/lib/blu-card';
import type { BluCardPayload } from '@/types/pro';

export function BluCardView({
  card,
  compact = false,
}: {
  card: BluCardPayload;
  compact?: boolean;
}) {
  const tx = useT();
  const [qrUrl, setQrUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [downloadingPng, setDownloadingPng] = useState(false);

  useEffect(() => {
    let active = true;
    generateQrDataUrl(card.canonical_url, 320)
      .then((url) => {
        if (active) setQrUrl(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [card.canonical_url]);

  const theme = card.card_theme || 'graphite';
  const themeClasses =
    theme === 'cobalt'
      ? 'bg-blu-electricHover text-white border-blu-electric'
      : theme === 'alabaster'
      ? 'bg-blu-warm text-blu-ink border-blu-borderStrong'
      : 'bg-blu-charcoal text-white border-white/15';

  const mutedText = theme === 'alabaster' ? 'text-blu-inkSecondary' : 'text-white/70';

  const copyProfileLink = async () => {
    try {
      await navigator.clipboard.writeText(card.canonical_url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleDownloadPdf = async () => {
    setDownloadingPdf(true);
    try {
      await downloadBluCardPdf(card);
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handleDownloadPng = async () => {
    setDownloadingPng(true);
    try {
      await downloadBluCardPng(card);
    } finally {
      setDownloadingPng(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className={`overflow-hidden rounded-3xl border shadow-sm ${themeClasses}`}>
        <div className="h-2 w-full bg-blu-electric" />
        <div className={compact ? 'p-5' : 'p-7 sm:p-8'}>
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              {card.avatar_url ? (
                <img
                  src={resolveMediaUrl(card.avatar_url) || ''}
                  alt={card.name}
                  className="h-14 w-14 shrink-0 rounded-full object-cover ring-2 ring-white/20"
                />
              ) : (
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-blu-electric font-display text-lg font-bold text-white">
                  {card.name.slice(0, 2).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h2 className="truncate font-display text-xl font-bold tracking-[-0.02em]">
                    {card.name}
                  </h2>
                  {card.verification.identity_verified && (
                    <BadgeCheck className="h-5 w-5 shrink-0 text-blu-sky" aria-label={tx('Identity Verified')} />
                  )}
                </div>
                <p className={`mt-0.5 text-sm ${mutedText} line-clamp-2`}>
                  {card.headline || card.primary_trade || tx('Skilled Professional')}
                </p>
              </div>
            </div>
            <BluLogo
              variant="mark"
              theme={card.card_theme === 'alabaster' ? 'light' : 'dark'}
              size="sm"
              className="shrink-0"
            />
          </div>

          <div className={`mt-4 flex flex-wrap items-center gap-2 text-xs ${mutedText}`}>
            {card.primary_trade && <span>{card.primary_trade}</span>}
            {card.district && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" />
                {tx('{0}, Sri Lanka', [card.district])}
              </span>
            )}
            {card.years_experience > 0 && <span>{tx('· {0} yrs exp', [card.years_experience])}</span>}
          </div>

          {/* Clear Verified vs Self-Declared Status */}
          <div className="mt-4 flex flex-wrap gap-1.5 text-[11px] font-semibold">
            {card.verification.identity_verified && (
              <span
                className={`rounded-full px-2.5 py-1 ${
                  theme === 'alabaster'
                    ? 'bg-blu-electric/12 text-blu-electricHover'
                    : 'bg-blu-electric/20 text-blu-sky'
                }`}
              >
                {tx('Identity Verified')}
              </span>
            )}
            {card.verification.qualification_verified && (
              <span
                className={`rounded-full px-2.5 py-1 ${
                  theme === 'alabaster'
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-emerald-500/20 text-emerald-300'
                }`}
              >
                {tx('Qualification Verified')}
              </span>
            )}
            {card.open_to_work && (
              <span
                className={`rounded-full px-2.5 py-1 ${
                  theme === 'alabaster'
                    ? 'border border-blu-borderStrong bg-white text-blu-ink'
                    : 'bg-white/15 text-white'
                }`}
              >
                {tx('Open to Work')}
              </span>
            )}
          </div>

          {/* QR + Permitted Contact */}
          <div className="mt-6 flex flex-col justify-between gap-5 border-t border-current/10 pt-5 sm:flex-row sm:items-end">
            <div className="space-y-1.5 text-xs">
              {card.contact.whatsapp && (
                <a
                  href={card.contact.whatsapp_url || '#'}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 font-medium hover:underline"
                >
                  <MessageCircle
                    className={`h-3.5 w-3.5 ${theme === 'alabaster' ? 'text-emerald-700' : 'text-emerald-400'}`}
                  />
                  {tx('WhatsApp: {0}', [card.contact.whatsapp])}
                </a>
              )}
              {card.contact.phone && (
                <a
                  href={`tel:${card.contact.phone}`}
                  className="flex items-center gap-2 font-medium hover:underline"
                >
                  <Phone className="h-3.5 w-3.5 text-[#3B82F6]" />
                  {card.contact.phone}
                </a>
              )}
              {card.contact.email && (
                <a
                  href={`mailto:${card.contact.email}`}
                  className="flex items-center gap-2 font-medium hover:underline"
                >
                  <Mail className="h-3.5 w-3.5 text-[#3B82F6]" />
                  {card.contact.email}
                </a>
              )}
              <p className={`pt-1 font-mono text-[11px] ${mutedText}`}>
                {card.canonical_url.replace(/^https?:\/\//, '')}
              </p>
            </div>

            <div className="flex flex-col items-center rounded-2xl bg-white p-2.5 text-blu-ink shrink-0 self-start sm:self-end">
              {qrUrl ? (
                <img src={qrUrl} alt={tx('QR code for {0}', [card.name])} className="h-24 w-24" />
              ) : (
                <div className="flex h-24 w-24 items-center justify-center">
                  <QrCode className="h-10 w-10 text-blu-inkMuted" />
                </div>
              )}
              <span className="mt-1 text-[9px] font-bold uppercase tracking-wider text-blu-inkSecondary">
                {tx('Scan Profile')}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        <a
          href={buildWhatsAppShareUrl(card)}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center justify-center gap-1.5 rounded-full bg-emerald-700 px-3.5 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-800"
        >
          <MessageCircle className="h-3.5 w-3.5" />
          {tx('Share WhatsApp')}
        </a>
        <button
          type="button"
          onClick={() => downloadVCard(card)}
          className="inline-flex items-center justify-center gap-1.5 rounded-full bg-blu-charcoal px-3.5 py-2.5 text-xs font-semibold text-white transition hover:bg-blu-electric"
        >
          <UserPlus className="h-3.5 w-3.5" />
          {tx('Save Contact (.vcf)')}
        </button>
        <button
          type="button"
          onClick={copyProfileLink}
          className="col-span-2 inline-flex items-center justify-center gap-1.5 rounded-full border border-blu-borderStrong bg-white px-3.5 py-2.5 text-xs font-semibold text-blu-ink transition hover:border-blu-ink sm:col-span-1"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? tx('Link Copied') : tx('Copy Link')}
        </button>
        <button
          type="button"
          onClick={handleDownloadPdf}
          disabled={downloadingPdf}
          className="inline-flex items-center justify-center gap-1.5 rounded-full border border-blu-borderStrong bg-white px-3.5 py-2.5 text-xs font-semibold text-blu-ink transition hover:border-blu-ink disabled:opacity-60"
        >
          <Download className="h-3.5 w-3.5" />
          {downloadingPdf ? tx('Building PDF...') : tx('Printable Card PDF')}
        </button>
        <button
          type="button"
          onClick={handleDownloadPng}
          disabled={downloadingPng}
          className="inline-flex items-center justify-center gap-1.5 rounded-full border border-blu-borderStrong bg-white px-3.5 py-2.5 text-xs font-semibold text-blu-ink transition hover:border-blu-ink disabled:opacity-60"
        >
          <ImageIcon className="h-3.5 w-3.5" />
          {downloadingPng ? tx('Building PNG...') : tx('Download Card PNG')}
        </button>
        <button
          type="button"
          onClick={() => downloadQrPng(card.canonical_url, card.slug)}
          className="col-span-2 inline-flex items-center justify-center gap-1.5 rounded-full border border-blu-borderStrong bg-white px-3.5 py-2.5 text-xs font-semibold text-blu-ink transition hover:border-blu-ink sm:col-span-1"
        >
          <QrCode className="h-3.5 w-3.5" />
          {tx('Download QR PNG')}
        </button>
        <a
          href={`/in/${card.slug}`}
          className="col-span-2 inline-flex items-center justify-center gap-1.5 rounded-full border border-blu-borderStrong bg-white px-3.5 py-2.5 text-xs font-semibold text-blu-electric transition hover:border-blu-electric sm:col-span-3"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          {tx('View Full Profile')}
        </a>
      </div>
    </div>
  );
}
