import { servicesContent } from './services.ts'
import { faqContent } from './faqs.ts'
import { visualAssets } from './visual-assets.ts'

export type HomeImage = {
  src: string
  alt: string
  width: number
  height: number
  position?: string
  approved: boolean
  provenance: string // Client approval reference or image license/source.
  credit?: string
  assetId?: string // Shared identity for alternate crops of the same photograph.
  fullSrc?: string // Optional local, optimized lightbox rendition.
  variants?: { src: string; width: number }[]
  sizes?: string
}

type Section<T> = { enabled: boolean; approved: boolean; eyebrow: string; title: string; items: T[] }
export type ProcessStep = { title: string; description: string }
export type Differentiator = { title: string; description: string }
export type Story = { title: string; names: string[]; story: string; image: HomeImage; weddingDate?: string; approved: boolean; consent: boolean }
export type Testimonial = { quote: string; attribution: string; approved: boolean; consent: boolean }

// Draft editorial copy is recorded in docs/homepage-content.md for client review.
// No services, claims, workflows, reviews or FAQ answers are inferred from drafts.
export const homeContent = {
  meta: {
    title: 'Apex Matrimony | Where Beautiful Journeys Begin',
    description: 'Discover Apex Matrimony, an informational matrimonial website inspired by Maharashtrian traditions, meaningful connections and lifelong companionship.',
  },
  hero: {
    enabled: true,
    eyebrow: 'Apex Matrimony',
    title: 'Where Beautiful Journeys Begin',
    titleLines: ['Where Beautiful', 'Journeys Begin'],
    description: 'Meaningful connections. Lifelong companionship.',
    primary: { label: 'Enquire Now', to: '/enquiry' },
    secondary: { label: 'Explore Services', to: '/services' },
    footnote: 'Rooted in tradition. Open to a beautiful tomorrow.',
    fallbackLabel: 'The beginning of something meaningful',
    image: visualAssets['hero-desktop'] as HomeImage | null,
    mobileImage: visualAssets['hero-mobile'] as HomeImage | null,
  },
  about: {
    enabled: true,
    eyebrow: 'Tradition, thoughtfully carried forward',
    title: 'About Apex Matrimony',
    lead: 'Every new chapter begins with a meaningful connection.',
    description: 'Apex Matrimony brings a Maharashtrian perspective to the idea of lifelong companionship â€” a meeting of shared traditions, personal hopes and new beginnings.',
    cta: { label: 'More About Apex', to: '/about' },
    fallbackWords: ['Tradition.', 'Connection.', 'Companionship.'],
    image: visualAssets['home-introduction'] as HomeImage | null,
  },
  services: servicesContent,
  process: {
    enabled: false, approved: false, eyebrow: 'How it works', title: 'A thoughtful beginning.',
    items: [
      { title: 'Connect with our team.', description: 'Start a conversation about your enquiry.' },
      { title: 'Share your requirements.', description: 'Discuss your preferences and expectations.' },
      { title: 'Receive personalized assistance.', description: 'Understand the support available for your journey.' },
    ],
  } as Section<ProcessStep>,
  differentiators: { enabled: false, approved: false, eyebrow: 'Why Apex Matrimony', title: 'What makes our approach personal.', image: null as HomeImage | null, items: [] } as Section<Differentiator> & { image: HomeImage | null },
  gallery: {
    enabled: true, approved: true, eyebrow: 'Wedding inspiration', title: 'Moments that hold meaning.',
    description: 'An AI-generated editorial collection inspired by Maharashtrian wedding traditions. These illustrative scenes do not depict Apex Matrimony customers or actual client weddings.',
    items: [visualAssets['gallery-ceremony'], visualAssets['gallery-nauvari'], visualAssets['gallery-mandap'], visualAssets['gallery-paithani'], visualAssets['gallery-details'], visualAssets['gallery-couple']] as HomeImage[],
  },
  stories: { enabled: false, approved: false, eyebrow: 'Real journeys', title: 'Stories, shared with permission.', items: [] } as Section<Story>,
  testimonials: { enabled: false, approved: false, eyebrow: 'In their words', title: 'Thoughts from our clients.', items: [] } as Section<Testimonial>,
  faq: faqContent,
  finalCta: {
    enabled: true,
    image: visualAssets['closing-cta'] as HomeImage | null,
    eyebrow: 'A new chapter awaits', title: 'Begin Your Journey Together',
    description: 'Take the first step towards your next chapter.',
    label: 'Enquire Now', to: '/enquiry', whatsappLabel: 'Enquire on WhatsApp',
  },
}

export function isApprovedImage(image: HomeImage | null | undefined): image is HomeImage {
  return Boolean(image?.approved && image.src && image.alt && image.provenance && image.width > 0 && image.height > 0)
}
export function isPublished<T>(section: Section<T>): boolean {
  return section.enabled && section.approved && section.items.length > 0
}


