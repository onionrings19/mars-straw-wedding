import { useRef, useState } from 'react'
import { m, useInView, useReducedMotion } from 'motion/react'

const ease = [0.22, 0.65, 0.25, 1]
const shown = { opacity: 1, x: 0, y: 0 }

export default function ScrollReveal({ children, style, side, delay = 0, animate = true, active = true, className = '' }) {
  const anchor = useRef(null)
  const visible = useInView(anchor, { amount: 'some', margin: '0px 0px -12px 0px' })
  const [focused, setFocused] = useState(false)
  const reduced = useReducedMotion()
  const hidden = {
    opacity: 0,
    x: side === 'left' ? -40 : side === 'right' ? 40 : 0,
    y: side ? 0 : 16,
  }
  const revealed = reduced || !animate || focused || (active && visible)

  return (
    <div
      ref={anchor}
      className={className}
      style={style}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false)
      }}
    >
      <m.div
        className="size-full"
        initial={reduced || !animate ? false : hidden}
        animate={revealed ? shown : hidden}
        transition={reduced || focused
          ? { duration: 0 }
          : { duration: revealed ? (side ? 0.78 : 0.62) : 0.22, delay: revealed ? delay : 0, ease }}
      >
        {children}
      </m.div>
    </div>
  )
}
