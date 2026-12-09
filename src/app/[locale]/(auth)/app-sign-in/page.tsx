import { Suspense } from 'react';

import { AppSignIn } from '@/components/user/auth/AppSignIn';
import { AuthCardSkeleton } from '@/components/user/states';
import { ROUTES } from '@/config/routes';
import { userPageMetadata } from '@/lib/userMetadata';

export const generateMetadata = userPageMetadata('appSignIn', ROUTES.appSignIn);

// Reads `?next` with useSearchParams, which needs a boundary for the static shell.
export default function Page() {
  return (
    <Suspense fallback={<AuthCardSkeleton />}>
      <AppSignIn />
    </Suspense>
  );
}
