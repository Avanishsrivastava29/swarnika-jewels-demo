import { usePathname } from 'expo-router';
import type { ReactNode } from 'react';

import { useIsLoggedIn } from '@/services/auth';

import { EmptyState } from './Illustrations';
import { goToLogin } from './navigation';
import { Screen } from './Screen';

/**
 * Wraps screens that belong to a customer (My Plans, receipts, profile details).
 * Guests see a short message and a Login button; after logging in they come back here.
 */
export function LoginGate({ children, title, body }: { children: ReactNode; title?: string; body?: string }) {
  const loggedIn = useIsLoggedIn();
  const pathname = usePathname();
  if (loggedIn) return <>{children}</>;
  return (
    <Screen title={title}>
      <EmptyState
        icon="lock-closed-outline"
        title="Please log in"
        body={body ?? 'Log in with your mobile number to see this. It takes less than a minute.'}
        action="Login"
        onAction={() => goToLogin(pathname)}
      />
    </Screen>
  );
}
