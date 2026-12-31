import type { HomeImage } from './home'

export type MatrimonyService = {
  id: string
  title: string
  description: string
  image?: HomeImage
  benefits: string[]
  enquiryMessage: string
}

// Shared by the homepage and internal page. No unapproved offerings are seeded.
export const servicesContent = {
  enabled: false,
  approved: false,
  eyebrow: 'Our services',
  title: 'Support for your next chapter.',
  items: [] as MatrimonyService[],
}

export function publishedServices(): MatrimonyService[] {
  if (!servicesContent.enabled || !servicesContent.approved) return []
  return servicesContent.items.filter(item => /^[a-z][a-z0-9-]*$/.test(item.id) && item.title && item.description)
}

