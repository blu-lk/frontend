'use client';

import { useEffect, useState } from 'react';
import { useT } from '@/lib/i18n';
import Link from 'next/link';
import QRCode from 'qrcode';
import { QrCode } from 'lucide-react';

export function ProfileQuickQrCard({
  slug,
  name,
  canonicalUrl,
}: {
  slug: string;
  name: string;
  canonicalUrl: string;
}) {
  const tx = useT();
  const [qrUrl, setQrUrl] = useState<string>('');

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(canonicalUrl, {
      width: 164,
      margin: 1,
      color: { dark: '#111318', light: '#FFFFFF' },
    })
      .then((dataUrl) => {
        if (active) setQrUrl(dataUrl);
      })
      .catch(() => {
        if (active) setQrUrl('');
      });
    return () => {
      active = false;
    };
  }, [canonicalUrl]);

  return (
    <div className="rounded-panel border border-blu-border bg-blu-surface p-6">
      <div className="flex items-center justify-between gap-2">
        <h2 className="type-meta text-blu-inkMuted">{tx('Canonical Profile & Blu Card')}</h2>
        <QrCode className="h-4 w-4 text-blu-electric" />
      </div>

      <div className="mt-4 flex items-center gap-4 rounded-card border border-blu-border bg-blu-warm p-3.5">
        <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-control border border-blu-border bg-white p-1.5">
          {qrUrl ? (
            <img
              src={qrUrl}
              alt={tx('{0} Blu Card QR code', [name])}
              className="h-full w-full object-contain"
            />
          ) : (
            <QrCode className="h-8 w-8 text-blu-inkMuted" />
          )}
        </div>
        <div className="min-w-0">
          <p className="truncate font-mono text-xs font-bold text-blu-ink">blu.lk/in/{slug}</p>
          <p className="mt-1 text-xs leading-relaxed text-blu-inkSecondary">
            {tx('Scan on site to open this verified profile, save contact (.vcf), or print a business card.')}
          </p>
        </div>
      </div>

      <Link
        href={`/in/${slug}/card`}
        className="mt-4 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-blu-charcoal px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blu-electric focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric"
      >
        {tx('Open Digital Blu Card')}
      </Link>
    </div>
  );
}
