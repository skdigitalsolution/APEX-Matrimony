import type { HomeImage } from './home'
import { visualAssets } from './visual-assets.ts'

export type PageMeta = { title: string; description: string }
export type EditorialBlock = { enabled: boolean; approved: boolean; title: string; paragraphs: string[] }
const hiddenBlock = (title: string): EditorialBlock => ({ enabled: false, approved: false, title, paragraphs: [] })

// General editorial framing is draft copy for review, not company history or claims.
export const pageContent = {
  about: {
    meta: { title: 'About Us | Apex Matrimony', description: 'An introduction to Apex Matrimony and a Maharashtrian perspective on tradition, connection and lifelong companionship.' },
    hero: { title: 'About Us', eyebrow: 'Apex Matrimony', description: 'Tradition, connection and the possibility of a beautiful tomorrow.', image: visualAssets['about-banner'] },
    introduction: { eyebrow: 'The meaning of together', title: 'A new chapter. A shared beginning.', lead: 'A lifelong commitment is also a deeply personal choice.', paragraphs: ['Apex Matrimony is centred on the idea of companionship through a Maharashtrian cultural lens.', 'Shared traditions can create a sense of belonging. Individual hopes, values and perspectives give every new beginning its own meaning.'] },
    cultural: { eyebrow: 'A cultural perspective', title: 'Traditions that hold meaning.', paragraphs: ['A wedding marks a beginning, carrying family traditions into a new chapter. The rituals, colours and details of a Maharashtrian celebration tell a story of belonging.', 'That sense of continuity sits alongside something equally personal: the hopes two people bring to a life together.'] },
    philosophy: hiddenBlock('Our philosophy'),
    approach: hiddenBlock('Our approach'),
    values: { enabled: false, approved: false, title: 'Brand values', items: [] as { title: string; description: string }[] },
    image: visualAssets['about-editorial'] as HomeImage | null,
    cta: { title: 'Your next chapter starts with a conversation.', description: 'Explore the ways to get in touch with Apex Matrimony.', label: 'Enquire Now', to: '/enquiry' },
  },
  services: {
    meta: { title: 'Matrimony Services | Apex Matrimony', description: 'Explore matrimony services information from Apex Matrimony and find the contact page for service enquiries.' },
    hero: { title: 'Matrimony Services', eyebrow: 'Thoughtful beginnings', description: 'Space for your traditions, your preferences and your next chapter.', image: visualAssets['services-banner'] },
    introduction: { eyebrow: 'A personal decision', title: 'Begin with what matters to you.', paragraphs: ['Every journey towards companionship is personal. Your values, family traditions and hopes for the future offer a thoughtful place to begin.'] },
    availability: { title: 'Looking for service information?', description: 'Visit our contact page for current enquiry options. Service information will be published here once confirmed.' },
    faqIds: [] as string[],
    cta: { title: 'Considering your next chapter?', description: 'Find the available ways to contact Apex Matrimony.', label: 'Service Enquiries', to: '/enquiry' },
  },
  howItWorks: {
    meta: { title: 'How It Works | Apex Matrimony', description: 'Consider your matrimony enquiry, explore questions to reflect on and find current contact options for Apex Matrimony.' },
    hero: { title: 'How It Works', eyebrow: 'One thoughtful step at a time', description: 'A meaningful beginning starts with a little clarity.', image: visualAssets['process-banner'] },
    introduction: { eyebrow: 'Before you begin', title: 'Make room for the things that matter.', paragraphs: ['Taking time to reflect on what companionship means to you can make your first enquiry more focused. There is no single story that every new beginning must follow.'] },
    preparation: { title: 'A few things to reflect on', description: 'These are optional reflection prompts, not document requirements or a description of the Apex Matrimony consultation process.', items: [
      { title: 'Your values & traditions', description: 'Which traditions and everyday values feel meaningful to you?' },
      { title: 'Your hopes for the future', description: 'What does a shared life and lasting companionship mean to you?' },
      { title: 'Your questions', description: 'What would you like to understand before taking the next step?' },
    ] },
    requirements: { enabled: false, approved: false, title: 'Information to prepare', items: [] as string[] },
    faqIds: [] as string[],
    cta: { title: 'Ready to explore the next step?', description: 'Visit the contact page for current enquiry options.', label: 'Consultation Enquiries', to: '/enquiry?context=consultation' },
  },
  contact: {
    meta: { title: 'Contact Us | Apex Matrimony', description: 'Find configured contact details for Apex Matrimony. When available, prepare an enquiry to review and send through WhatsApp.' },
    hero: { title: 'Contact Us', eyebrow: 'Your next chapter', description: 'Let a meaningful conversation be the beginning.' },
    introduction: { eyebrow: 'Get in touch', title: 'Start with a few words.', description: 'Use the enquiry form to prepare a message for Apex Matrimony. When WhatsApp enquiries are available, you can review your message in WhatsApp before sending it.' },
    unavailable: 'WhatsApp enquiries are currently unavailable. This form cannot send your details at the moment.',
    noContact: 'Direct contact details are not currently published. Please check back for available contact options.',
    image: visualAssets['contact-support'] as HomeImage | null,
    mapTitle: 'Find our office',
    hoursTitle: 'Opening hours',
  },
}

export const enquiryFormContent = {
  title: 'Your enquiry',
  description: 'A few details to begin a conversation.',
  nameLabel: 'Full Name', phoneLabel: 'Mobile Number', emailLabel: 'Email Address (optional)', messageLabel: 'Enquiry Message',
  phoneHint: 'Enter a 10-digit Indian mobile number starting with 6â€“9. You may include +91.',
  consent: 'I agree to share the details above with Apex Matrimony through WhatsApp for this enquiry.',
  privacy: 'Your details are not stored by this website. Continuing opens a prepared message in WhatsApp for you to review and send.',
  action: 'Continue to WhatsApp', disabledAction: 'WhatsApp unavailable',
  errorSummary: 'Please check the highlighted fields.',
}



export const enquiryPageContent = {
  meta: { title: 'Matrimonial enquiry | Apex Matrimony', description: 'Prepare your matrimonial biodata privately, review it and download a PDF on your own device.' },
  hero: { title: 'Matrimonial enquiry', eyebrow: 'Your next chapter', description: 'Prepare your biodata, at your own pace.' },
}

