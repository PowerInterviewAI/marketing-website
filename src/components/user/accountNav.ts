import { CreditCard, LayoutDashboard, type LucideIcon, ShieldCheck } from 'lucide-react';

import { USER_NAV_LINKS, type UserNavKey } from '@/config/routes';

const ICONS: Record<UserNavKey, LucideIcon> = {
  overview: LayoutDashboard,
  billing: CreditCard,
  security: ShieldCheck,
};

/** The account pages, with their icons, for the header menu and the account area's own nav. */
export const ACCOUNT_NAV = USER_NAV_LINKS.map((link) => ({ ...link, icon: ICONS[link.key] }));
