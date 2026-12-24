import { router, type Href } from 'expo-router';

import type { AppLink } from '@/lib/types';

/** Opens an in-app link stored in data (banners, notifications). */
export function openLink(link: AppLink): void {
  router.navigate({ pathname: link.pathname, params: link.params } as unknown as Href);
}
