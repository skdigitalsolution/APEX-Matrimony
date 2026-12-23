import { analyticsConfig, type ContactEventName, type ContactSource } from '../config/analytics'

export function trackContact(name: ContactEventName, source: ContactSource) {
  if (!analyticsConfig.enabled || !analyticsConfig.handler) return
  // Construct a fixed payload: never pass URLs, form values or query parameters.
  try { analyticsConfig.handler({ name, source }) } catch { /* Tracking must never block an enquiry. */ }
}
