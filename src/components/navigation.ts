import { router, type Href } from 'expo-router';

import type { AppLink } from '@/lib/types';
import { isLoggedIn } from '@/services/auth';

/** Opens an in-app link stored in data (banners, notifications). */
export function openLink(link: AppLink): void {
  router.navigate({ pathname: link.pathname, params: link.params } as unknown as Href);
}

/** Opens the login screen; after logging in the customer is taken to `next`. */
export function goToLogin(next?: string): void {
  router.push({ pathname: '/login', params: next ? { next } : {} });
}

/**
 * For actions that need an account (join a plan, pay, see My Plans).
 * Returns true when logged in. Otherwise opens the login screen, which returns to `next`, and returns false.
 */
export function requireLogin(next: string): boolean {
  if (isLoggedIn()) return true;
  goToLogin(next);
  return false;
}

/**
 * Leaves the login screens: closes them and opens `next` if given.
 * Without `next` the customer is back on the tab they started from.
 */
export function finishLogin(next?: string): void {
  if (router.canDismiss()) router.dismissAll();
  else router.replace('/home');
  if (next && next.startsWith('/')) router.push(next as Href);
}
