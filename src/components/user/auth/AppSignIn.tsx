'use client';

import React, { useEffect, useRef } from 'react';

import { Loader2 } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';

import { ROUTES } from '@/config/routes';
import { useLocale } from '@/i18n/LocaleProvider';
import { useUserMessages } from '@/i18n/UserMessagesProvider';
import { localizePath } from '@/i18n/config';
import { api } from '@/lib/api/client';
import { markSignedIn, safeNextPath } from '@/lib/api/session';

/**
 * Where the desktop app sends the browser when it opens the account area: `?next=<path>` and
 * `#code=<code>`, a single-use code the backend issued the app a moment ago.
 *
 * The code rides in the fragment because a fragment is never sent to a server or in a Referer,
 * and it is cleared from the address bar before anything else happens, so it does not survive in
 * history either. A missing or spent code is not an error page: it goes to sign-in with the same
 * `next`, so the user still ends up where the app was taking them.
 */
export const AppSignIn: React.FC = () => {
  const t = useUserMessages();
  const router = useRouter();
  const locale = useLocale();
  const params = useSearchParams();
  const next = safeNextPath(params.get('next'), ROUTES.user);
  // Strict mode runs the effect twice, and the second run would find the fragment already gone.
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const code = new URLSearchParams(window.location.hash.slice(1)).get('code');
    window.history.replaceState(null, '', window.location.pathname + window.location.search);

    const toSignIn = () => {
      const query = new URLSearchParams({ next, reason: 'handoff' });
      router.replace(`${localizePath(locale, ROUTES.signIn)}?${query.toString()}`);
    };

    if (!code) {
      toSignIn();
      return;
    }
    api
      .exchangeHandoff(code)
      .then(() => {
        markSignedIn();
        router.replace(localizePath(locale, next));
      })
      .catch(toSignIn);
  }, [next, locale, router]);

  return (
    <div
      role="status"
      className="flex w-full max-w-[26rem] flex-col items-center gap-3 rounded-2xl border border-border bg-card p-8 text-center shadow-elevation-2"
    >
      <Loader2 className="size-6 animate-spin text-primary" aria-hidden="true" />
      <p className="text-sm font-medium">{t.appSignIn.signingIn}</p>
    </div>
  );
};
