import { OverviewView } from '@/components/user/OverviewView';
import { ROUTES } from '@/config/routes';
import { userPageMetadata } from '@/lib/userMetadata';

export const generateMetadata = userPageMetadata('overview', ROUTES.user);

export default function UserOverviewPage() {
  return <OverviewView />;
}
