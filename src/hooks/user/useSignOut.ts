'use client';

import { useCallback, useState } from 'react';

import { useRouter } from 'next/navigation';

import { ROUTES } from '@/config/routes';
import { useLocale } from '@/i18n/LocaleProvider';
import { localizePath } from '@/i18n/config';
import { api } from '@/lib/api/client';
import { markSignedOut } from '@/lib/api/session';

/**
 * Ends the session on the backend, then forgets it here and goes home. The local hint is
 * cleared even if the API call fails: a sign-out that leaves the menu saying "signed in"
 * because the network blinked is worse than one that leaves a dead session to expire.
 */
export function useSignOut() {
  const router = useRouter();
  const locale = useLocale();
  const [pending, setPending] = useState(false);

  const signOut = useCallback(async () => {
    setPending(true);
    try {
      await api.logout();
    } catch {
      // See above.
    }
    markSignedOut();
    // Reset as well: signing out from the home page replaces to the same route, so this
    // component stays mounted and would keep its control disabled.
    setPending(false);
    router.replace(localizePath(locale, ROUTES.home));
  }, [router, locale]);

  return { signOut, pending };
}
