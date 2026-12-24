/**
 * Static content (demo): offers, onboarding slides, FAQs, terms, about, languages and the launch pop-up.
 * Real version: a CMS table in Supabase, so the jeweller can edit offers without an app update.
 */
import {
  ABOUT_PARAGRAPHS,
  APP_TERMS,
  FAQS,
  FEEDBACK_TOPICS,
  LANGUAGES,
  LAUNCH_PROMO,
  OFFERS,
  ONBOARDING_SLIDES,
} from '@/data/content';

export function useOffers() {
  return OFFERS;
}

export function getOnboardingSlides() {
  return ONBOARDING_SLIDES;
}

export function useFaqs() {
  return FAQS;
}

export function useAppTerms() {
  return APP_TERMS;
}

export function useAbout() {
  return ABOUT_PARAGRAPHS;
}

export function useLanguages() {
  return LANGUAGES;
}

export function getFeedbackTopics(kind: 'suggestion' | 'issue'): string[] {
  return FEEDBACK_TOPICS[kind];
}

export function getLaunchPromo() {
  return LAUNCH_PROMO;
}

// The launch pop-up is shown once per app launch (not saved, so it returns next time the app opens).
let promoShownThisLaunch = false;

export function shouldShowLaunchPromo(): boolean {
  return !promoShownThisLaunch;
}

export function markLaunchPromoShown(): void {
  promoShownThisLaunch = true;
}
