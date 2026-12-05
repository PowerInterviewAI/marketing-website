import { Suspense } from 'react';

import { SignUpForm } from '@/components/user/auth/SignUpForm';
import { AuthCardSkeleton } from '@/components/user/states';
import { ROUTES } from '@/config/routes';
import { userPageMetadata } from '@/lib/userMetadata';

export const generateMetadata = userPageMetadata('signUp', ROUTES.signUp);

// The form reads `?next` with useSearchParams, which needs a boundary for the static shell.
export default function Page() {
  return (
    <Suspense fallback={<AuthCardSkeleton />}>
      <SignUpForm />
    </Suspense>
  );
}
