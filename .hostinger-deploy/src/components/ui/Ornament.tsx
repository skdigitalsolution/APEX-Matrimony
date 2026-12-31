import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference'
import { motion } from 'framer-motion'
import { motionTokens } from '../../config/motion'
export function Ornament({ centered = false }: { centered?: boolean }) {
  const reduced = useReducedMotionPreference() !== false
  return <motion.svg aria-hidden="true" focusable="false" viewBox="0 0 120 24" className={`ornament ${centered ? 'mx-auto' : ''}`} fill="none" initial={reduced ? false : { opacity: 0.7, scaleX: 0.85 }} whileInView={{ opacity: 1, scaleX: 1 }} viewport={motionTokens.viewport} transition={{ duration: reduced ? 0 : motionTokens.duration.entrance, ease: motionTokens.ease }}>
    <path d="M0 12h38m44 0h38M48 12c0-6 6-9 12-10 0 6-3 10-12 10Zm24 0c0-6-6-9-12-10 0 6 3 10 12 10ZM48 12c0 6 6 9 12 10 0-6-3-10-12-10Zm24 0c0 6-6 9-12 10 0-6 3-10 12-10Z" stroke="currentColor" strokeWidth="1" />
  </motion.svg>
}

