import type { Variants } from 'framer-motion'

export const motionTokens = {
  duration: { fast: 0.16, control: 0.2, route: 0.24, entrance: 0.44, image: 0.65, cinematic: 1.1 },
  ease: [0.22, 1, 0.36, 1] as const,
  stagger: 0.055,
  distance: 14,
  parallax: 3,
  hover: { lift: -1.5, imageScale: 1.012 },
  viewport: { once: true, amount: 0.12 },
}
export const motionCssVariables = {
  '--motion-fast': `${motionTokens.duration.fast}s`,
  '--motion-control': `${motionTokens.duration.control}s`,
  '--motion-entrance': `${motionTokens.duration.entrance}s`,
  '--motion-image': `${motionTokens.duration.image}s`,
  '--motion-ease': `cubic-bezier(${motionTokens.ease.join(',')})`,
  '--motion-hover-lift': `${motionTokens.hover.lift}px`,
  '--motion-image-scale': motionTokens.hover.imageScale,
}
export const entranceTransition = { duration: motionTokens.duration.entrance, ease: motionTokens.ease }
// Content starts readable; no essential text or control waits at opacity zero.
export const fadeIn: Variants = { hidden: { opacity: 0.86 }, visible: { opacity: 1, transition: entranceTransition } }
export const fadeUp: Variants = { hidden: { opacity: 0.86, y: motionTokens.distance }, visible: { opacity: 1, y: 0, transition: entranceTransition } }
export const fadeLeft: Variants = { hidden: { opacity: 0.86, x: motionTokens.distance }, visible: { opacity: 1, x: 0, transition: entranceTransition } }
export const fadeRight: Variants = { hidden: { opacity: 0.86, x: -motionTokens.distance }, visible: { opacity: 1, x: 0, transition: entranceTransition } }
export const headingReveal: Variants = { hidden: { opacity: 0.9, y: 6 }, visible: { opacity: 1, y: 0, transition: entranceTransition } }
export const imageMask: Variants = { hidden: { opacity: 0.9, clipPath: 'inset(0% 1% 0% 0%)' }, visible: { opacity: 1, clipPath: 'inset(0% 0% 0% 0%)', transition: { duration: motionTokens.duration.image, ease: motionTokens.ease } } }
export const staggerReveal: Variants = { hidden: {}, visible: { transition: { staggerChildren: motionTokens.stagger } } }
export const imageZoom = { scale: motionTokens.hover.imageScale, transition: { duration: motionTokens.duration.image } }
export const buttonHover = { y: motionTokens.hover.lift, transition: { duration: motionTokens.duration.control } }
export const mobileMenu: Variants = { hidden: { opacity: 0.8, y: -6 }, visible: { opacity: 1, y: 0, transition: { duration: motionTokens.duration.control, ease: motionTokens.ease } }, exit: { opacity: 0, y: -4, transition: { duration: motionTokens.duration.fast } } }

