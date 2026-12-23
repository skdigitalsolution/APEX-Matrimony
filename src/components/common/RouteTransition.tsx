import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference'
import { motion } from 'framer-motion'
import { Outlet, useLocation } from 'react-router-dom'
import { motionTokens } from '../../config/motion'
export function RouteTransition() {
  const { pathname } = useLocation()
  const reduced = useReducedMotionPreference() !== false
  // Incoming page only: no exit wait, duplicate page, blank interval or blocked controls.
  return <motion.div key={pathname} className="route-transition" data-route={pathname} initial={reduced ? false : { opacity: 0.96, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduced ? 0 : motionTokens.duration.route, ease: motionTokens.ease }}><Outlet /></motion.div>
}

