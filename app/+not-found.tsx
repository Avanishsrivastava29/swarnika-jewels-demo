import { router } from 'expo-router';

import { EmptyState } from '@/components/Illustrations';
import { Screen } from '@/components/Screen';

export default function NotFound() {
  return (
    <Screen title="Page not found">
      <EmptyState
        icon="compass-outline"
        title="Page not found"
        body="This page does not exist. Let’s take you back home."
        action="Go to home"
        onAction={() => router.replace('/')}
      />
    </Screen>
  );
}
