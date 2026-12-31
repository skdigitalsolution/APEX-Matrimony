export type FaqItem = { id: string; title: string; content: string; approved: boolean }
export const faqContent = {
  enabled: false,
  approved: false,
  eyebrow: 'A little clarity',
  title: 'Before your first conversation.',
  items: [] as FaqItem[],
}
export function publishedFaqs(ids?: string[]) {
  if (!faqContent.enabled || !faqContent.approved) return []
  return faqContent.items.filter(item => item.approved && item.title && item.content && (!ids || ids.includes(item.id)))
}

