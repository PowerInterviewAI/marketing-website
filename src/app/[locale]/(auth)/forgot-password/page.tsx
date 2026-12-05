import { Suspense } from 'react';

import { ForgotPasswordForm } from '@/components/user/auth/ForgotPasswordForm';
import { AuthCardSkeleton } from '@/components/user/states';
import { ROUTES } from '@/config/routes';
import { userPageMetadata } from '@/lib/userMetadata';

export const generateMetadata = userPageMetadata('forgotPassword', ROUTES.forgotPassword);

// The form reads `?next` with useSearchParams, which needs a boundary for the static shell.
export default function Page() {
  return (
    <Suspense fallback={<AuthCardSkeleton />}>
      <ForgotPasswordForm />
    </Suspense>
  );
}
