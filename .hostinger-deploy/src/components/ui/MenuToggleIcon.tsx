import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference'
import { motion } from 'framer-motion'
import { motionTokens } from '../../config/motion'
export function MenuToggleIcon({ open }: { open: boolean }) {
  const reduced = useReducedMotionPreference() !== false
  const transition = { duration: reduced ? 0 : motionTokens.duration.control, ease: motionTokens.ease }
  return <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
    <motion.line x1="4" x2="20" y1="6" y2="6" initial={false} animate={{ y: open ? 6 : 0, rotate: open ? 45 : 0 }} transition={transition} style={{ originX: 0.5, originY: 0.5 }} />
    <motion.line x1="4" x2="20" y1="12" y2="12" initial={false} animate={{ opacity: open ? 0 : 1, scaleX: open ? 0 : 1 }} transition={transition} />
    <motion.line x1="4" x2="20" y1="18" y2="18" initial={false} animate={{ y: open ? -6 : 0, rotate: open ? -45 : 0 }} transition={transition} style={{ originX: 0.5, originY: 0.5 }} />
  </svg>
}

