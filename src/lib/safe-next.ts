/** Returns a path on this site, or null. Browsers drop tabs and newlines, so a pattern check alone is not safe. */
export function safeNextPath(value: string | null | undefined): string | null {
  if (!value || !value.startsWith('/')) return null;
  const base = 'https://blu.invalid';
  try {
    const url = new URL(value, base);
    const path = url.pathname + url.search + url.hash;
    return url.origin === base && !path.startsWith('//') ? path : null;
  } catch {
    return null;
  }
}

/** Adds the current `next` value to a sign-in or sign-up link, so an invitation is not lost on the way. */
export function withNext(href: string, next: string | null | undefined): string {
  const safe = safeNextPath(next);
  return safe ? `${href}?next=${encodeURIComponent(safe)}` : href;
}
