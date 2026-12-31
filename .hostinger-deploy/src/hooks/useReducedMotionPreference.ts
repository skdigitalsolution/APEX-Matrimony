import { useMediaQuery } from './useMediaQuery'
// Explicit matchMedia subscription also handles preference changes while a page is open.
export function useReducedMotionPreference() {
  return useMediaQuery('(prefers-reduced-motion: reduce)')
}

