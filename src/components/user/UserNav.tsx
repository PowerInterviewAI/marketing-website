'use client';

import React from 'react';

import { CreditCard, LayoutDashboard, ShieldCheck } from 'lucide-react';
import { usePathname } from 'next/navigation';

import { ROUTES } from '@/config/routes';
import { LocalizedLink } from '@/i18n/LocalizedLink';
import { useUserMessages } from '@/i18n/UserMessagesProvider';
import { stripLocale } from '@/i18n/config';
import { cn } from '@/lib/utils';

const ITEMS = [
  { key: 'overview', href: ROUTES.user, icon: LayoutDashboard },
  { key: 'billing', href: ROUTES.userBilling, icon: CreditCard },
  { key: 'security', href: ROUTES.userSecurity, icon: ShieldCheck },
] as const;

/**
 * The user area's own navigation: a column beside the content on wide screens, a row of tabs
 * above it on a phone. Real links either way, so each page has its own URL.
 */
export const UserNav: React.FC = () => {
  const t = useUserMessages().nav;
  const pathname = stripLocale(usePathname());

  return (
    <nav
      aria-label={t.label}
      // Bleeds to the screen edge on a phone so a scrolled tab is not clipped mid-word: the
      // margins match Container's padding at each width.
      className="-mx-4 overflow-x-auto px-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:overflow-visible lg:px-0"
    >
      <ul className="flex gap-1 border-b border-border lg:flex-col lg:border-b-0">
        {ITEMS.map(({ key, href, icon: Icon }) => {
          const active = pathname === href;
          return (
            <li key={key}>
              <LocalizedLink
                href={href}
                prefetch={false}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex min-h-11 items-center gap-2.5 whitespace-nowrap px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  // Tabs on a phone: an underline marks the page.
                  '-mb-px border-b-2 lg:mb-0 lg:rounded-lg lg:border-b-0',
                  active
                    ? 'border-primary text-foreground lg:bg-accent'
                    : 'border-transparent text-muted-foreground hover:text-foreground lg:hover:bg-accent/60'
                )}
              >
                <Icon className="size-4" aria-hidden="true" />
                {t[key]}
              </LocalizedLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};
