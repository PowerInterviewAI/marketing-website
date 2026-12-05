'use client';

import { useCallback, useEffect } from 'react';

import { useRouter, useSearchParams } from 'next/navigation';

import { ROUTES } from '@/config/routes';
import { useLocale } from '@/i18n/LocaleProvider';
import { localizePath } from '@/i18n/config';
import { api } from '@/lib/api/client';
import { isMarkedSignedIn, markSignedIn, safeNextPath } from '@/lib/api/session';

/**
 * Where a sign-in, sign-up or reset ends: the validated `next` parameter, or the user area.
 * Also sends a reader who is already signed in straight there, after checking with the API
 * that the hint is still true - a stale hint would otherwise bounce between two pages.
 */
export function useAuthRedirect() {
  const router = useRouter();
  const locale = useLocale();
  const params = useSearchParams();
  const next = safeNextPath(params.get('next'), ROUTES.user);
  const expired = params.get('reason') === 'expired';

  const finish = useCallback(() => {
    markSignedIn();
    router.replace(localizePath(locale, next));
  }, [router, locale, next]);

  useEffect(() => {
    if (expired || !isMarkedSignedIn()) return;
    let cancelled = false;
    api
      .me()
      .then(() => {
        if (!cancelled) router.replace(localizePath(locale, next));
      })
      .catch(() => {
        // Not signed in after all: stay on the form.
      });
    return () => {
      cancelled = true;
    };
  }, [expired, router, locale, next]);

  /** `?next=...` for links between the auth pages, so the destination survives switching. */
  const carry = params.get('next') ? `?next=${encodeURIComponent(next)}` : '';

  return { finish, next, expired, carry };
}
