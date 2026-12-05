'use client';

import React, { useState } from 'react';

import { CreditCard, LayoutDashboard, LogIn, LogOut, ShieldCheck, UserRound } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ROUTES } from '@/config/routes';
import { useSignOut } from '@/hooks/user/useSignOut';
import { useSignedIn } from '@/hooks/user/useSignedIn';
import { useMessages } from '@/i18n/LocaleProvider';
import { LocalizedLink } from '@/i18n/LocalizedLink';
import { ApiError, api } from '@/lib/api/client';
import { markSignedOut } from '@/lib/api/session';
import type { Me } from '@/lib/api/types';
import { cn } from '@/lib/utils';

const LINKS = [
  { key: 'overview', href: ROUTES.user, icon: LayoutDashboard },
  { key: 'billing', href: ROUTES.userBilling, icon: CreditCard },
  { key: 'security', href: ROUTES.userSecurity, icon: ShieldCheck },
] as const;

/**
 * The header's account entry: "Sign in" for a visitor, a menu for a signed-in user. Decided
 * after mount from the signed-in hint, so the page stays static and no request is made; the
 * slot keeps its size meanwhile so nothing shifts when it resolves.
 */
export const UserMenu: React.FC<{ className?: string }> = ({ className }) => {
  const t = useMessages().userChrome.menu;
  const signedIn = useSignedIn();
  const { signOut, pending } = useSignOut();
  const [me, setMe] = useState<Me | null>(null);

  // Who is signed in, fetched the first time the menu opens rather than on every page view:
  // the header is on every marketing page, and most visits never open it.
  const loadMe = () => {
    if (me) return;
    api
      .me()
      .then(setMe)
      .catch((err: unknown) => {
        // A dead session: drop the hint so the header goes back to "Sign in".
        if (err instanceof ApiError && err.isUnauthorized) markSignedOut();
      });
  };

  if (signedIn === null) {
    return <span className={cn('inline-block h-9 w-20', className)} aria-hidden="true" />;
  }

  if (!signedIn) {
    return (
      <Button asChild variant="ghost" size="sm" className={className}>
        <LocalizedLink href={ROUTES.signIn} prefetch={false}>
          {t.signIn}
        </LocalizedLink>
      </Button>
    );
  }

  return (
    <DropdownMenu onOpenChange={(open) => open && loadMe()}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label={t.openMenu}
          className={cn('text-muted-foreground hover:text-foreground', className)}
        >
          <span className="flex size-8 items-center justify-center rounded-full border border-border bg-surface-1">
            <UserRound className="size-4" />
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLabel className="flex flex-col gap-0.5">
          {me ? (
            <>
              <span className="truncate text-sm font-semibold text-foreground">{me.username}</span>
              <span className="truncate text-xs font-normal text-muted-foreground">{me.email}</span>
            </>
          ) : (
            <span>{t.userArea}</span>
          )}
        </DropdownMenuLabel>
        {LINKS.map(({ key, href, icon: Icon }) => (
          <DropdownMenuItem key={key} asChild>
            <LocalizedLink href={href} prefetch={false}>
              <Icon />
              {t[key]}
            </LocalizedLink>
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          disabled={pending}
          onSelect={(event) => {
            event.preventDefault();
            void signOut();
          }}
        >
          <LogOut />
          {t.signOut}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

/** The same entries for the mobile menu sheet, as plain links. */
export const UserMenuLinks: React.FC<{ onNavigate?: () => void }> = ({ onNavigate }) => {
  const t = useMessages().userChrome.menu;
  const signedIn = useSignedIn();
  const { signOut, pending } = useSignOut();

  if (signedIn === null) return null;

  if (!signedIn) {
    return (
      <Button asChild variant="outline">
        <LocalizedLink href={ROUTES.signIn} prefetch={false} onClick={onNavigate}>
          <LogIn />
          {t.signIn}
        </LocalizedLink>
      </Button>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <Button asChild variant="outline">
        <LocalizedLink href={ROUTES.user} prefetch={false} onClick={onNavigate}>
          <UserRound />
          {t.userArea}
        </LocalizedLink>
      </Button>
      <Button
        variant="ghost"
        disabled={pending}
        onClick={() => {
          onNavigate?.();
          void signOut();
        }}
      >
        <LogOut />
        {t.signOut}
      </Button>
    </div>
  );
};
