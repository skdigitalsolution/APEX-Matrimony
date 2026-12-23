type Position = [number, number]
let activeEntry = ''
let frozen: { entry: string; position: Position; href: string } | null = null

export function setScrollEntry(entry: string) {
  activeEntry = entry
  if (frozen && frozen.entry !== entry) frozen = null
}
export function navigationScrollPosition(entry: string, fallback: Position): Position {
  return frozen?.entry === entry ? frozen.position : fallback
}
export function lockPageScroll() {
  const snapshot = { entry: activeEntry, position: [window.scrollX, window.scrollY] as Position, href: window.location.href }
  frozen = snapshot
  const previous = document.body.style.overflow
  document.body.style.overflow = 'hidden'
  return () => {
    document.body.style.overflow = previous
    if (window.location.href === snapshot.href) {
      if (frozen === snapshot) frozen = null
      if (window.scrollX !== snapshot.position[0] || window.scrollY !== snapshot.position[1]) window.scrollTo({ left: snapshot.position[0], top: snapshot.position[1], behavior: 'instant' })
    }
    // On navigation, retain the pre-overlay snapshot until the new route commits.
  }
}
