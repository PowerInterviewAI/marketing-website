/**
 * The site's own record that this browser is signed in.
 *
 * The real session is the backend's httpOnly cookie on the API's host, which neither page
 * scripts nor this site's proxy can read. This hint is what lets the header show the user menu
 * and `src/proxy.ts` send a signed-out visitor to sign-in without a request to the API. It
 * proves nothing: a stale hint meets a 401 on the first API call, which clears it.
 *
 * Plain data and no imports beyond the name: `src/proxy.ts` reads `SIGNED_IN_COOKIE`.
 */
export const SIGNED_IN_COOKIE = 'pia_signed_in';

const MAX_AGE_SECONDS = 30 * 24 * 60 * 60;

export function markSignedIn(): void {
  const secure = window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${SIGNED_IN_COOKIE}=1; Path=/; Max-Age=${MAX_AGE_SECONDS}; SameSite=Lax${secure}`;
  window.dispatchEvent(new Event(SIGNED_IN_EVENT));
}

export function markSignedOut(): void {
  document.cookie = `${SIGNED_IN_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax`;
  window.dispatchEvent(new Event(SIGNED_IN_EVENT));
}

export function isMarkedSignedIn(): boolean {
  return document.cookie.split('; ').some((part) => part === `${SIGNED_IN_COOKIE}=1`);
}

/** Fired on this window when the hint changes, so the header updates without a reload. */
export const SIGNED_IN_EVENT = 'pia:signed-in-change';

/**
 * A `next` parameter is only ever a path on this site. Anything else - an absolute URL, a
 * protocol-relative `//evil.example`, a backslash trick - would make sign-in an open redirect.
 * Returns the locale-neutral path, or the fallback.
 */
export function safeNextPath(value: string | null | undefined, fallback: string): string {
  if (!value) return fallback;
  if (!value.startsWith('/') || value.startsWith('//') || value.includes('\\')) return fallback;
  return value;
}
