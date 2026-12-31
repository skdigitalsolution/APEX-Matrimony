import { useEffect, useLayoutEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'
import { navigationScrollPosition, setScrollEntry } from '../../utils/scrollPosition'

export function ScrollToTop() {
  const location = useLocation()
  const navigation = useNavigationType()
  const positions = useRef(new Map<string, [number, number]>())
  const lastPosition = useRef<[number, number]>([0, 0])
  const entry = `${location.key}:${location.pathname}${location.search}${location.hash}`

  useEffect(() => {
    const previous = window.history.scrollRestoration
    window.history.scrollRestoration = 'manual'
    // One passive listener for history restoration; no React renders or layout scans.
    const record = () => { if (document.body.style.overflow !== 'hidden') lastPosition.current = [window.scrollX, window.scrollY] }
    window.addEventListener('scroll', record, { passive: true })
    return () => { window.removeEventListener('scroll', record); window.history.scrollRestoration = previous }
  }, [])

  useLayoutEffect(() => {
    setScrollEntry(entry)
    const saved = navigation === 'POP' ? positions.current.get(entry) : undefined
    let anchor: HTMLElement | null = null
    if (location.hash) {
      try { anchor = document.getElementById(decodeURIComponent(location.hash.slice(1))) } catch { /* Ignore malformed fragments. */ }
    }
    if (saved) window.scrollTo({ left: saved[0], top: saved[1], behavior: 'instant' })
    else if (anchor) anchor.scrollIntoView({ behavior: 'instant', block: 'start' })
    else window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
    lastPosition.current = [window.scrollX, window.scrollY]
    if (!location.hash) document.getElementById('main-content')?.focus({ preventScroll: true })
    const cache = positions.current
    return () => {
      cache.set(entry, navigationScrollPosition(entry, lastPosition.current))
      if (cache.size > 100) cache.delete(cache.keys().next().value!)
    }
  }, [entry, navigation, location.hash])
  return null
}

