'use client';

import { useCallback } from 'react';

import { useRouter } from 'next/navigation';

import { ROUTES } from '@/config/routes';
import { useLocale } from '@/i18n/LocaleProvider';
import { localizePath, stripLocale } from '@/i18n/config';
import { markSignedOut } from '@/lib/api/session';

/**
 * Sends the reader to sign-in after the API refused their session, keeping the page they were
 * on as `next` so they land back on it, and `reason=expired` so the form says why.
 */
export function useSessionExpired(): () => void {
  const router = useRouter();
  const locale = useLocale();

  return useCallback(() => {
    markSignedOut();
    const here = stripLocale(window.location.pathname) + window.location.search;
    const params = new URLSearchParams({ next: here, reason: 'expired' });
    router.replace(`${localizePath(locale, ROUTES.signIn)}?${params.toString()}`);
  }, [router, locale]);
}
