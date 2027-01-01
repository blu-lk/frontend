'use client';

import { useState } from 'react';
import { useT } from '@/lib/i18n';
import { Check, Link2, Mail, MessageCircle, Share2 } from 'lucide-react';

interface ShareBarProps {
  title: string;
  path: string;
  compact?: boolean;
  dark?: boolean;
}

export function ShareBar({ title, path, compact = false, dark = false }: ShareBarProps) {
  const tx = useT();
  const [copied, setCopied] = useState(false);

  const getUrl = () => {
    if (typeof window !== 'undefined') {
      return `${window.location.origin}${path}`;
    }
    const base = (process.env.NEXT_PUBLIC_SITE_URL || 'https://blu.lk').replace(/\/$/, '');
    return `${base}${path}`;
  };

  function copyLink() {
    const url = getUrl();
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function openShare(network: 'whatsapp' | 'linkedin' | 'x' | 'facebook' | 'email') {
    const url = encodeURIComponent(getUrl());
    const text = encodeURIComponent(title);
    const map = {
      whatsapp: `https://wa.me/?text=${text}%20${url}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
      x: `https://twitter.com/intent/tweet?text=${text}&url=${url}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}`,
      email: `mailto:?subject=${text}&body=${text}%0A%0A${url}`,
    };
    window.open(map[network], '_blank', 'noopener,noreferrer');
  }

  // Phones have their own share menu, which already lists every app the reader uses.
  function sharePhone() {
    if (navigator.share) {
      navigator.share({ title, url: getUrl() }).catch(() => {});
    } else {
      copyLink();
    }
  }

  const btnCls = dark
    ? 'inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] px-3 py-2 text-xs font-semibold text-blu-iceInk transition-colors hover:border-blu-sky hover:bg-white/[0.12] hover:text-white'
    : 'inline-flex items-center justify-center gap-1.5 rounded-xl border border-blu-border bg-white px-3 py-2 text-xs font-semibold text-blu-charcoal transition-colors hover:border-blu-electric hover:text-blu-electric';

  return (
    <>
    <button type="button" onClick={sharePhone} className={`${btnCls} min-h-[44px] shrink-0 px-4 !text-sm sm:!hidden`}>
      {copied ? <Check className="h-4 w-4 text-emerald-500" /> : <Share2 className={`h-4 w-4 ${dark ? 'text-blu-sky' : 'text-blu-electric'}`} />}
      <span>{copied ? tx('Copied') : tx('Share')}</span>
    </button>
    <div className="hidden flex-wrap items-center gap-2 sm:flex">
      {!compact && (
        <span className={`inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider mr-1 ${dark ? 'text-blu-darkSecondary' : 'text-blu-inkMuted'}`}>
          <Share2 className={`h-3.5 w-3.5 ${dark ? 'text-blu-sky' : 'text-blu-electric'}`} />{' '}{tx('Share')}
        </span>
      )}

      <button type="button" onClick={() => openShare('whatsapp')} className={btnCls} title={tx('Share on WhatsApp')}>
        <MessageCircle className="h-3.5 w-3.5 text-emerald-600" />
        <span>{tx('WhatsApp')}</span>
      </button>

      <button type="button" onClick={() => openShare('facebook')} className={btnCls} title={tx('Share on Facebook')}>
        <svg className="h-3.5 w-3.5 fill-current text-[#1877F2]" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M13.5 9H16V6h-2.5C11.57 6 10 7.57 10 9.5V11H8v3h2v7h3v-7h2.3l.7-3H13V9.5c0-.28.22-.5.5-.5Z" />
        </svg>
        {!compact && <span>{tx('Facebook')}</span>}
      </button>

      <button type="button" onClick={() => openShare('linkedin')} className={btnCls} title={tx('Share on LinkedIn')}>
        <svg className="h-3.5 w-3.5 fill-current text-[#0A66C2]" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5A2 2 0 1 0 5.25 7.5A2 2 0 1 0 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.22 8.22C14.37 8.22 13.38 9.24 12.92 9.98V8.5H9.55C9.6 9.48 9.55 19.5 9.55 19.5H12.92V13.36C12.92 13.02 12.95 12.69 13.05 12.45C13.32 11.78 13.94 11.09 14.98 11.09C16.34 11.09 16.88 12.13 16.88 13.65V19.5H20.25L20.44 13.02Z" />
        </svg>
        {!compact && <span>{tx('LinkedIn')}</span>}
      </button>

      <button type="button" onClick={() => openShare('x')} className={btnCls} title={tx('Share on X')}>
        <svg className={`h-3.5 w-3.5 fill-current ${dark ? 'text-white' : 'text-blu-charcoal'}`} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
        {!compact && <span>X</span>}
      </button>

      <button type="button" onClick={() => openShare('email')} className={btnCls} title={tx('Share via Email')}>
        <Mail className={`h-3.5 w-3.5 ${dark ? 'text-blu-sky' : 'text-blu-inkSecondary'}`} />
        {!compact && <span>{tx('Email')}</span>}
      </button>

      <button type="button" onClick={copyLink} className={btnCls} title={tx('Copy link')}>
        {copied ? (
          <Check className="h-3.5 w-3.5 text-emerald-500" />
        ) : (
          <Link2 className={`h-3.5 w-3.5 ${dark ? 'text-blu-sky' : 'text-blu-inkSecondary'}`} />
        )}
        <span>{copied ? tx('Copied') : tx('Copy link')}</span>
      </button>
    </div>
    </>
  );
}
