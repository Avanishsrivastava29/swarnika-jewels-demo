import { Redirect } from 'expo-router';

import { startRoute, useSession } from '@/services/auth';

/** Sends the user to onboarding (first launch), profile setup (just logged in) or Home. Guests can browse. */
export default function Index() {
  const session = useSession();
  return <Redirect href={startRoute(session)} />;
}
