import { Suspense } from 'react';

import { BillingView } from '@/components/user/billing/BillingView';
import { Skeleton } from '@/components/user/states';
import { ROUTES } from '@/config/routes';
import { userPageMetadata } from '@/lib/userMetadata';

export const generateMetadata = userPageMetadata('billing', ROUTES.userBilling);

// BillingView reads `?plan` with useSearchParams, which needs a boundary for the static shell.
export default function UserBillingPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 rounded-2xl" />}>
      <BillingView />
    </Suspense>
  );
}
