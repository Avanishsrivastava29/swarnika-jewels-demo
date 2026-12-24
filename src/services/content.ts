/**
 * Static content (demo): offers, onboarding slides, FAQs and terms.
 * Real version: a CMS table in Supabase, so the jeweller can edit offers without an app update.
 */
import { APP_TERMS, FAQS, OFFERS, ONBOARDING_SLIDES } from '@/data/content';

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
