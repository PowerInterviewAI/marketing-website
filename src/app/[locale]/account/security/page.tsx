import { SecurityView } from '@/components/user/SecurityView';
import { ROUTES } from '@/config/routes';
import { userPageMetadata } from '@/lib/userMetadata';

export const generateMetadata = userPageMetadata('security', ROUTES.userSecurity);

export default function UserSecurityPage() {
  return <SecurityView />;
}
