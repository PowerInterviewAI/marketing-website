import { Suspense } from 'react';

import { BillingView, type PlanOffer } from '@/components/user/billing/BillingView';
import { Skeleton } from '@/components/user/states';
import { ROUTES } from '@/config/routes';
import { format, pluralize } from '@/i18n/format';
import { getMessages } from '@/i18n/messages';
import { type LocaleParams, getLocale } from '@/i18n/server';
import { isPassPlan } from '@/lib/api/types';
import { formatUsd, getPaidPlans, savingPercent } from '@/lib/plans';
import { userPageMetadata } from '@/lib/userMetadata';

export const generateMetadata = userPageMetadata('billing', ROUTES.userBilling);

/**
 * The pass cards say what the pricing page says, in its own translated words: who each pass
 * suits, the monthly price, what is billed once and the saving. Built here because the pricing
 * catalogue is server-side; only the finished strings reach the browser.
 */
export default async function UserBillingPage(props: LocaleParams) {
  const locale = await getLocale(props);
  const { pricing } = getMessages(locale);

  const offers: PlanOffer[] = getPaidPlans().flatMap((plan) => {
    if (!isPassPlan(plan.plan) || plan.months === null) return [];
    const saving = savingPercent(plan);
    return [
      {
        plan: plan.plan,
        name: pricing.planNames[plan.plan],
        tagline: pricing.plans[plan.plan],
        perMonth: formatUsd(plan.price_per_month_usd, locale),
        billedAs: format(pricing.billedAs, {
          price: formatUsd(plan.price_usd, locale),
          months: plan.months.toLocaleString(locale),
          monthNoun: pluralize(locale, plan.months, pricing.monthNoun),
        }),
        save: saving > 0 ? format(pricing.save, { percent: saving }) : null,
        popular: plan.popular,
      },
    ];
  });

  return (
    // BillingView reads `?plan` with useSearchParams, which needs a boundary for the static shell.
    <Suspense fallback={<Skeleton className="h-96 rounded-2xl" />}>
      <BillingView
        offers={offers}
        perks={[pricing.features.unlimited, pricing.features.sotaModel, pricing.features.noRenewal]}
        labels={{ perMonth: pricing.perMonth, popular: pricing.popular }}
      />
    </Suspense>
  );
}
