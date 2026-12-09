import { Suspense } from 'react';

import { SignInForm } from '@/components/user/auth/SignInForm';
import { AuthCardSkeleton } from '@/components/user/states';
import { ROUTES } from '@/config/routes';
import { userPageMetadata } from '@/lib/userMetadata';

export const generateMetadata = userPageMetadata('signIn', ROUTES.signIn);

// The form reads `?next` with useSearchParams, which needs a boundary for the static shell.
export default function Page() {
  return (
    <Suspense fallback={<AuthCardSkeleton />}>
      <SignInForm />
    </Suspense>
  );
}
