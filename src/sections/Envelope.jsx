import { m, useReducedMotion } from 'motion/react'
import envelopeUrl from '../assets/redesign/p1-envelope.webp'

const ease = [0.65, 0, 0.22, 1]
// The dip follows the flap’s edge and keeps the wax seal attached as the flap folds.
const flap = 'polygon(0 0, 100% 0, 100% 52%, 68% 66%, 65% 79%, 35% 79%, 32% 66%, 0 52%)'
const pocket = 'polygon(0 52%, 32% 66%, 35% 79%, 65% 79%, 68% 66%, 100% 52%, 100% 100%, 0 100%)'

export default function Envelope({ opening, onOpen, onOpened }) {
  const reducedMotion = useReducedMotion()
  const image = (
    <img
      src={envelopeUrl}
      alt=""
      width="1080"
      height="1920"
      fetchPriority="high"
      draggable="false"
      className="block size-full select-none object-fill"
    />
  )

  return (
    <section id="envelope" aria-label="Open the wedding invitation" className="absolute inset-0 z-10 overflow-hidden">
      <button
        type="button"
        aria-label="Open Mars and Strawberry’s wedding invitation"
        aria-controls="invitation"
        aria-expanded={opening}
        disabled={opening}
        onClick={() => onOpen(!reducedMotion)}
        className="relative block size-full cursor-pointer border-0 bg-transparent p-0 text-white focus-visible:outline focus-visible:-outline-offset-8 focus-visible:outline-cream"
        style={{ perspective: '950px' }}
      >
        <m.span
          aria-hidden="true"
          className="absolute inset-0"
          style={{ clipPath: pocket }}
          initial={false}
          animate={{ y: opening ? '52%' : '0%' }}
          transition={{ duration: 0.82, delay: opening ? 0.34 : 0, ease }}
          onAnimationComplete={opening ? onOpened : undefined}
        >
          {image}
        </m.span>
        <m.span
          aria-hidden="true"
          className="absolute inset-0 origin-top [backface-visibility:hidden]"
          style={{ clipPath: flap }}
          initial={false}
          animate={opening
            ? { rotateX: [0, 62, 105], y: ['0%', '0%', '-42%'] }
            : { rotateX: 0, y: '0%' }}
          transition={{ duration: 0.95, times: [0, 0.5, 1], ease }}
        >
          {image}
        </m.span>
        <m.span
          aria-hidden="true"
          initial={false}
          animate={{ opacity: opening ? 0 : 1 }}
          transition={{ duration: 0.18 }}
          className="pointer-events-none absolute inset-x-[23%] top-[84%] block text-center font-copy text-[2.85cqw] leading-snug tracking-[0.16em] uppercase"
        >
          Click the envelope to open
        </m.span>
      </button>
    </section>
  )
}
