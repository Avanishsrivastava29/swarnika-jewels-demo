/**
 * Customer care (demo): suggestions and issues sent from the app.
 * Real version: creates a ticket in the shop's helpdesk and notifies the care team.
 */
import { brand } from '@/config/brand';
import { demoConfig } from '@/config/demo';
import type { Feedback, FeedbackKind } from '@/lib/types';
import { useAppStore } from '@/store/appStore';

import { delay, nextCounter } from './internal';

export class FeedbackError extends Error {}

export async function submitFeedback(input: { kind: FeedbackKind; topic: string; message: string }): Promise<Feedback> {
  if (!input.topic) throw new FeedbackError('Please choose a topic.');
  if (input.message.trim().length < 10) throw new FeedbackError('Please tell us a little more (at least 10 characters).');
  await delay(demoConfig.networkDelayMs);
  const n = nextCounter('feedback');
  const item: Feedback = {
    id: `fbk-${n}`,
    reference: `${brand.code}-T-${n}`,
    kind: input.kind,
    topic: input.topic,
    message: input.message.trim(),
    createdAt: new Date().toISOString(),
  };
  useAppStore.setState((s) => ({ feedback: [item, ...s.feedback] }));
  return item;
}
