import { Redirect } from 'expo-router';

import { startRoute, useSession } from '@/services/auth';

/** Sends the user to onboarding, login, profile setup or home. */
export default function Index() {
  const session = useSession();
  return <Redirect href={startRoute(session)} />;
}
