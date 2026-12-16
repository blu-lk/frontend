/**
 * Sri Lankan phone & WhatsApp validation helper.
 * Accepts standard Sri Lankan mobile (07X XXXXXXX, +94 7X XXXXXXX)
 * and landline (011/021/031/081/091 etc., 9 digits after +94 or 10 digits starting with 0).
 */
export function isValidSriLankanPhone(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return true; // Optional unless field is required
  const digits = trimmed.replace(/[\s\-()]/g, '');
  return /^(?:\+?94|0)(?:7\d{8}|[1-9]\d{8})$/.test(digits);
}

export function getSriLankanPhoneError(raw: string): string | null {
  if (!raw.trim()) return null;
  return isValidSriLankanPhone(raw)
    ? null
    : 'Enter a valid Sri Lankan phone or WhatsApp number (e.g. +94 77 123 4567 or 077 123 4567).';
}
