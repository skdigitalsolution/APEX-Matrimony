import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference'
import { Ornament } from './Ornament'
import { motion } from 'framer-motion'
import { motionTokens } from '../../config/motion'
export function Divider({ ornamental = false }: { ornamental?: boolean }) {
  const reduced = useReducedMotionPreference() !== false
  const entrance = { initial: reduced ? false as const : { scaleX: 0.7, opacity: 0.7 }, whileInView: { scaleX: 1, opacity: 1 }, viewport: motionTokens.viewport, transition: { duration: reduced ? 0 : motionTokens.duration.entrance, ease: motionTokens.ease } }
  return ornamental ? <div className="flex items-center gap-6" role="separator"><motion.span {...entrance} className="h-px flex-1 bg-border" style={{ originX: 1 }} /><Ornament /><motion.span {...entrance} className="h-px flex-1 bg-border" style={{ originX: 0 }} /></div> : <motion.hr {...entrance} className="border-0 border-t" />
}

