import { isApprovedImage, type HomeImage, type Story, type Testimonial } from '../data/home'

export function uniqueApprovedImages(images: HomeImage[]): HomeImage[] {
  const seenSources = new Set<string>()
  const seenIds = new Set<string>()
  return images.filter(isApprovedImage).filter(image => {
    const source = image.src.replace(/^\/+/, '').split(/[?#]/)[0]
    if (seenSources.has(source) || (image.assetId && seenIds.has(image.assetId))) return false
    seenSources.add(source)
    if (image.assetId) seenIds.add(image.assetId)
    return true
  })
}
export function approvedStories(items: Story[]): Story[] {
  return items.filter(item => item.approved && item.consent && item.title.trim() && item.story.trim() && item.names.filter(name => name.trim()).length >= 2 && isApprovedImage(item.image))
}
export function approvedTestimonials(items: Testimonial[]): Testimonial[] {
  return items.filter(item => item.approved && item.consent && item.quote.trim() && item.attribution.trim())
}
export function weddingDateLabel(value: string | undefined): string | null {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
  const date = new Date(`${value}T00:00:00Z`)
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== value) return null
  return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(date)
}
