export type ContactEventName = 'whatsapp_click' | 'phone_click' | 'email_click' | 'enquiry_handoff' | 'service_enquiry_click' | 'directions_click'
export type ContactSource = 'contact' | 'footer' | 'homepage' | 'floating' | 'mobile_bar' | 'services' | 'form'
export type ContactEvent = { name: ContactEventName; source: ContactSource }

// Enable only after client approval. No scripts or transport are installed.
export const analyticsConfig = {
  enabled: false,
  handler: null as ((event: ContactEvent) => void) | null,
}

