import { m, useReducedMotion } from 'motion/react'
import envelopeUrl from '../assets/redesign/p1-envelope.webp'
import instructionUrl from '../assets/redesign/p1-instruction.webp'
import instructionBounds from '../assets/redesign/p1-instruction.json'

const envelopeTransition = { duration: 1.15, ease: [0.65, 0, 0.22, 1] }
const [leftEdge, topEdge, rightEdge, bottomEdge] = instructionBounds

export default function Envelope({ opening, onOpen, onOpened }) {
  const reducedMotion = useReducedMotion()

  return (
    <section id="envelope" aria-label="Open the wedding invitation" className="absolute inset-0 z-10 overflow-hidden">
      <button
        type="button"
        aria-label="Open Mars and Strawberry’s wedding invitation"
        aria-controls="invitation"
        aria-expanded={opening}
        disabled={opening}
        onClick={() => onOpen(!reducedMotion)}
        className="relative block size-full cursor-pointer border-0 bg-transparent p-0 text-white focus-visible:outline focus-visible:-outline-offset-8 focus-visible:outline-[#ead1a9]"
      >
        {['top', 'bottom'].map(half => {
          const top = half === 'top'
          return (
            <m.span
              key={half}
              aria-hidden="true"
              className="absolute inset-0 bg-[#3a0808]"
              style={{ clipPath: top ? 'inset(0 0 50% 0)' : 'inset(50% 0 0 0)' }}
              initial={false}
              animate={{ y: opening ? (top ? '-51%' : '51%') : '0%' }}
              transition={envelopeTransition}
              onAnimationComplete={top && opening ? onOpened : undefined}
            >
              <img
                src={envelopeUrl}
                alt=""
                width="1080"
                height="1920"
                fetchPriority="high"
                draggable="false"
                className="block size-full select-none object-cover"
              />
            </m.span>
          )
        })}
        <m.img
          initial={false}
          animate={{ opacity: opening ? 0 : 1 }}
          transition={{ duration: 0.2 }}
          src={instructionUrl}
          alt=""
          draggable="false"
          className="pointer-events-none absolute h-auto"
          style={{
            left: `${leftEdge / 8.1}%`,
            top: `${(topEdge + bottomEdge) / 28.8}%`,
            width: `${(rightEdge - leftEdge) / 8.1}%`,
            transform: 'translateY(-50%)',
          }}
        />
      </button>
    </section>
  )
}
