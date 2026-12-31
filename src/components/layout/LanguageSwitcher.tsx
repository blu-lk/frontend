'use client';

import { apiFetch } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { useLocale, useT } from '@/lib/i18n';
import { LOCALES, type BluLocale } from '@/lib/translate';

/** EN / සිං / தமி control. Signed-in members also have the choice saved to their account. */
export function LanguageSwitcher({
  dark = false,
  fullNames = false,
}: {
  dark?: boolean;
  fullNames?: boolean;
}) {
  const tx = useT();
  const { locale, dict, setLocale } = useLocale();
  const { user } = useAuth();

  function choose(next: BluLocale) {
    if (next === locale) return;
    setLocale(next);
    if (user) {
      // The cookie already applies the change; the account copy is used for emails.
      apiFetch('/api/v1/me/account', {
        method: 'PATCH',
        body: JSON.stringify({ preferred_locale: next }),
      }).catch(() => {});
    }
  }

  return (
    <div
      role="group"
      aria-label={dict.nav.language}
      className={`inline-flex shrink-0 items-center rounded-full border p-0.5 ${
        dark ? 'border-white/[0.14] bg-blu-charcoal3' : 'border-blu-borderStrong bg-blu-warm'
      }`}
    >
      {LOCALES.map((item) => {
        const active = item.code === locale;
        return (
          <button
            key={item.code}
            type="button"
            lang={item.code}
            aria-label={item.name}
            aria-pressed={active}
            onClick={() => choose(item.code)}
            className={`whitespace-nowrap rounded-full font-bold transition ${
              fullNames ? 'px-4 py-2 text-sm' : 'px-2 py-1 text-[11px]'
            } ${
              active
                ? dark
                  ? 'bg-white text-blu-ink'
                  : 'bg-blu-charcoal2 text-white'
                : dark
                  ? 'text-blu-darkSecondary hover:text-white'
                  : 'text-blu-inkSecondary hover:text-blu-ink'
            }`}
          >
            {fullNames ? item.name : item.short}
          </button>
        );
      })}
    </div>
  );
}
