import { useRef } from 'react'
import { m, useInView, useReducedMotion } from 'motion/react'

const ease = [0.22, 0.65, 0.25, 1]

export default function ScrollReveal({ children, style, side, delay = 0, animate = true, active = true, className = '' }) {
  const anchor = useRef(null)
  const visible = useInView(anchor, { once: true, amount: 0.32, margin: '0px 0px -18px 0px' })
  const reduced = useReducedMotion()
  const hidden = {
    opacity: 0,
    x: side === 'left' ? -48 : side === 'right' ? 48 : 0,
    y: side ? 0 : 17,
  }

  return (
    <div ref={anchor} className={className} style={style}>
      <m.div
        className="size-full"
        initial={reduced || !animate ? false : hidden}
        animate={reduced || !animate || (active && visible) ? { opacity: 1, x: 0, y: 0 } : hidden}
        transition={reduced ? { duration: 0 } : { duration: side ? 1.15 : 1, delay, ease }}
      >
        {children}
      </m.div>
    </div>
  )
}
