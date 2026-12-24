/**
 * Demo-only helpers. Not part of the real app.
 */
import { resetStore } from '@/store/appStore';

/** Restores the starting data and returns the app to its first-launch state. */
export async function resetDemoData(): Promise<void> {
  resetStore();
}
