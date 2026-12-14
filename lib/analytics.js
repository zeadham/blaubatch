import { getConsent } from '@/lib/consent'

// Sends a Google Analytics 4 event. Does nothing when GA hasn't loaded (server render, ad blockers).
export function trackEvent(name, params = {}) {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return
  window.gtag('event', name, {
    page_path: window.location.pathname,
    language: /^\/ar(\/|$)/.test(window.location.pathname) ? 'ar' : 'en',
    ...params,
  })
}

// Sends a Meta Pixel standard event. Does nothing when the Pixel hasn't loaded (no consent, no ID, ad blockers).
export function trackMetaEvent(name, params = {}) {
  if (typeof window === 'undefined' || typeof window.fbq !== 'function') return
  window.fbq('track', name, params)
}

// LinkedIn conversion "Website lead form sent (all forms)" in Campaign Manager (event-specific, category Lead).
const LINKEDIN_LEAD_CONVERSION_ID = Number(process.env.NEXT_PUBLIC_LINKEDIN_LEAD_CONVERSION_ID || 33598921)

// Sends a LinkedIn Insight Tag conversion. Does nothing when the tag hasn't loaded (no consent,
// ad blockers) or the visitor has since withdrawn consent (the tag can't be unloaded mid-visit).
export function trackLinkedInConversion(conversionId) {
  if (typeof window === 'undefined' || typeof window.lintrk !== 'function') return
  if (getConsent() !== 'accepted') return
  window.lintrk('track', { conversion_id: conversionId })
}

// Google Ads conversion action "Submit lead form" listens for this event name.
const ADS_LEAD_CONVERSION = 'conversion_event_submit_lead_form'

// Call only after a form has actually been sent. Reports the lead to GA4 (its recommended
// generate_lead event), to Google Ads as a conversion, to Meta as a Lead, and to LinkedIn as a conversion.
export function trackLead(formName, params = {}) {
  trackEvent('generate_lead', { form_name: formName, ...params })
  trackEvent(ADS_LEAD_CONVERSION, { form_name: formName })
  trackMetaEvent('Lead', { content_name: formName })
  trackLinkedInConversion(LINKEDIN_LEAD_CONVERSION_ID)
}
