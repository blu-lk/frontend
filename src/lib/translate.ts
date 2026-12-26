export type BluLocale = 'en' | 'si' | 'ta';
export type Messages = Record<string, string>;
export type TranslateValue = string | number | boolean | null | undefined;
export type Translate = (
  source: string | null | undefined,
  values?: readonly TranslateValue[]
) => string;

export const LOCALE_COOKIE = 'blu_locale';
export const LOCALES: { code: BluLocale; short: string; name: string }[] = [
  { code: 'en', short: 'EN', name: 'English' },
  { code: 'si', short: 'සිං', name: 'සිංහල' },
  { code: 'ta', short: 'தமி', name: 'தமிழ்' },
];

export function parseLocale(value: string | null | undefined): BluLocale {
  return value === 'si' || value === 'ta' ? value : 'en';
}

/**
 * Messages are keyed by their English text (`{0}`, `{1}` mark values), so English needs no
 * catalogue and anything untranslated falls back to readable English instead of a raw key.
 */
export function createTranslate(messages: Messages): Translate {
  return (source, values) => {
    if (!source) return '';
    const template = messages[source] ?? source;
    if (!values) return template;
    return template.replace(/\{(\d+)\}/g, (_, index) => {
      const value = values[Number(index)];
      return value === null || value === undefined || typeof value === 'boolean' ? '' : String(value);
    });
  };
}

const MONTHS: Record<BluLocale, string[]> = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  si: ['ජනවාරි', 'පෙබරවාරි', 'මාර්තු', 'අප්‍රේල්', 'මැයි', 'ජූනි', 'ජූලි', 'අගෝස්තු', 'සැප්තැම්බර්', 'ඔක්තෝබර්', 'නොවැම්බර්', 'දෙසැම්බර්'],
  ta: ['ஜனவரி', 'பெப்ரவரி', 'மார்ச்', 'ஏப்ரல்', 'மே', 'ஜூன்', 'ஜூலை', 'ஓகஸ்ட்', 'செப்டெம்பர்', 'ஒக்டோபர்', 'நவம்பர்', 'டிசம்பர்'],
};

/**
 * Sri Lankan calendar date in the visitor's language. Month names are listed here because
 * browsers often lack Sinhala and Tamil date data, which would also break hydration.
 */
/** "3 hours ago" for the past week, then the date. */
export function formatAge(value: string, locale: BluLocale): string {
  const seconds = (Date.now() - new Date(value).getTime()) / 1000;
  if (!(seconds >= 0 && seconds < 7 * 86400)) return formatDate(value, locale);
  const ago = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
  if (seconds < 60) return ago.format(0, 'second');
  if (seconds < 3600) return ago.format(-Math.floor(seconds / 60), 'minute');
  if (seconds < 86400) return ago.format(-Math.floor(seconds / 3600), 'hour');
  return ago.format(-Math.floor(seconds / 86400), 'day');
}

export function formatDate(value: string | number | Date, locale: BluLocale): string {
  const time = new Date(value).getTime();
  if (Number.isNaN(time)) return '';
  const local = new Date(time + 5.5 * 60 * 60 * 1000);
  const day = local.getUTCDate();
  const month = MONTHS[locale][local.getUTCMonth()];
  const year = local.getUTCFullYear();
  return locale === 'si' ? `${year} ${month} ${day}` : `${day} ${month} ${year}`;
}
