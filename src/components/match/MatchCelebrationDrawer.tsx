'use client';

import { useState } from 'react';
import { BadgeCheck, IdCard, MessageCircle, Phone, ShieldCheck } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useT } from '@/lib/i18n';
import { parseLkr, quoteText, whatsappLink } from '@/lib/match';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import type { ProMatch } from '@/types/match';

const QUICK_NOTES = ['Can inspect today', 'Available tomorrow morning', 'Free site estimate'];

/** Shown after a right swipe, and again from My Matches to follow up. */
export function MatchCelebrationDrawer({
  match,
  followUp = false,
  onClose,
  onSaved,
}: {
  match: ProMatch;
  followUp?: boolean;
  onClose: () => void;
  onSaved?: (match: ProMatch) => void;
}) {
  const tx = useT();
  const [min, setMin] = useState(match.quote_min_lkr?.toString() ?? '');
  const [max, setMax] = useState(match.quote_max_lkr?.toString() ?? '');
  const [note, setNote] = useState(match.availability_note ?? '');
  const [saveError, setSaveError] = useState('');

  if (!match.whatsapp_message || !match.whatsapp_e164) return null;

  const low = parseLkr(min);
  const high = parseLkr(max);
  const badRange = low !== null && high !== null && high < low;
  const text = quoteText(match.whatsapp_message, low, high, note);

  // The link opens WhatsApp itself, because phones block windows opened after a network call.
  function saveQuote() {
    setSaveError('');
    apiFetch<{ match: ProMatch }>(`/api/v1/match/swipes/${match.swipe_id}/quote`, {
      method: 'PATCH',
      keepalive: true,
      body: JSON.stringify({
        quote_min_lkr: low,
        quote_max_lkr: high,
        availability_note: note.trim() || null,
        whatsapp_clicked: true,
      }),
    }).then(
      (res) => onSaved?.(res.match),
      () => setSaveError(tx('WhatsApp opened, but your quote was not saved on Blu. Tap the button again to retry.'))
    );
  }

  const shared = [
    { icon: ShieldCheck, show: match.shared.identity_verified, label: tx('Government ID verified') },
    {
      icon: BadgeCheck,
      show: match.shared.verified_qualifications_count > 0,
      label: tx('Verified qualifications: {0}', [match.shared.verified_qualifications_count]),
    },
    { icon: IdCard, show: match.shared.profile_is_public, label: tx('Your Blu Profile and portfolio link') },
    { icon: Phone, show: true, label: tx('Your phone number') },
  ].filter((item) => item.show);

  return (
    <BottomSheet
      open
      onClose={onClose}
      title={followUp ? tx('Follow up on WhatsApp') : tx('It’s a Match!')}
      subtitle={`${match.client_name} · ${match.request.reference_code}`}
      footer={
        <div className="space-y-2.5">
          {saveError && (
            <p role="alert" className="text-xs font-semibold text-blu-danger">
              {saveError}
            </p>
          )}
          <a
            href={badRange ? undefined : whatsappLink(match.whatsapp_e164, text)}
            aria-disabled={badRange}
            onClick={badRange ? undefined : saveQuote}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-emerald-700 px-6 text-base font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-emerald-800 active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 ${
              badRange ? 'pointer-events-none opacity-45' : ''
            }`}
          >
            <MessageCircle className="h-5 w-5" aria-hidden="true" />
            {tx('Send Quote on WhatsApp')}
          </a>
          <div className="grid grid-cols-2 gap-2.5">
            <a
              href={`tel:${match.client_whatsapp}`}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-blu-borderStrong text-sm font-semibold text-blu-ink transition-[border-color,transform] duration-150 hover:border-blu-charcoal active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              {tx('Call Client')}
            </a>
            <Button variant="ghost" size="sm" onClick={onClose}>
              {followUp ? tx('Close') : tx('Keep Swiping')}
            </Button>
          </div>
        </div>
      }
    >
      <div className="space-y-5">
        <div>
          <p className="text-base font-semibold text-blu-ink">{match.request.title}</p>
          <p className="mt-0.5 text-sm tabular-nums text-blu-inkSecondary">{match.client_whatsapp}</p>
        </div>

        {!followUp && (
          <div className="rounded-xl bg-blu-warm p-4">
            <p className="text-xs font-semibold text-blu-inkSecondary">{tx('The client can now see')}</p>
            <ul className="mt-2 space-y-1.5 text-sm font-medium text-blu-ink">
              {shared.map(({ icon: Icon, label }) => (
                <li key={label} className="flex items-center gap-2">
                  <Icon className="h-4 w-4 shrink-0 text-blu-verified" aria-hidden="true" />
                  {label}
                </li>
              ))}
            </ul>
            {!match.shared.profile_is_public && (
              <p className="mt-3 text-xs leading-relaxed text-blu-inkSecondary">
                {tx('Your Blu Profile is not published, so your message has no profile link. Publish it from your dashboard.')}
              </p>
            )}
          </div>
        )}

        <fieldset>
          <legend className="text-sm font-semibold text-blu-ink">{tx('Add a quick quote (optional)')}</legend>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <Input label={tx('LKR from')} inputMode="numeric" maxLength={11} value={min} onChange={(e) => setMin(e.target.value)} placeholder="15,000" />
            <Input label={tx('LKR to')} inputMode="numeric" maxLength={11} value={max} onChange={(e) => setMax(e.target.value)} placeholder="25,000" />
          </div>
          {badRange && (
            <p role="alert" className="mt-1.5 text-xs font-semibold text-blu-danger">
              {tx('The highest amount must be the same as or more than the lowest.')}
            </p>
          )}
          <div className="mt-3">
            <Input label={tx('When can you come?')} maxLength={240} value={note} onChange={(e) => setNote(e.target.value)} />
          </div>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {QUICK_NOTES.map((quick) => (
              <button
                key={quick}
                type="button"
                aria-pressed={note === quick}
                onClick={() => setNote(note === quick ? '' : quick)}
                className={`min-h-[44px] rounded-full border px-4 text-sm font-semibold transition-[border-color,background-color,color,transform] duration-150 active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric ${
                  note === quick ? 'border-blu-electric bg-blu-electricTint text-blu-electricHover' : 'border-blu-borderStrong text-blu-ink hover:border-blu-charcoal'
                }`}
              >
                {tx(quick)}
              </button>
            ))}
          </div>
        </fieldset>

        <div>
          <p className="text-sm font-semibold text-blu-ink">{tx('Your message')}</p>
          <p className="mt-2 whitespace-pre-wrap break-words rounded-xl rounded-tl-sm bg-[#E7F8EE] p-4 text-sm leading-relaxed text-blu-ink">{text}</p>
        </div>
      </div>
    </BottomSheet>
  );
}
