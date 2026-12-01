import { useId } from 'react'
import { m, useReducedMotion } from 'motion/react'
import envelopeUrl from '../assets/redesign/p1-envelope.webp'

// Follow the lace hem and the shadow around the wax seal in the source image.
const rightHem = `M0 0H540V532
  C527 537 514 545 499 548
  C486 552 473 551 459 558
  C444 566 445 579 434 594
  C419 616 390 635 349 645`
const sealEdge = `C351 686 331 740 286 754
  C241 769 204 732 191 688
  C186 670 185 655 187 644`
const leftHem = `C147 644 117 624 98 601
  C86 587 85 567 75 562
  C68 560 57 564 46 558
  C27 551 12 544 0 534Z`
const flapOutline = `${rightHem} ${sealEdge} ${leftHem}`
const pocketEdge = `${rightHem} C305 659 232 659 187 644 ${leftHem}`
const liftEase = [0.42, 0, 0.2, 1]
const openingDuration = 2.1
const pocketDelay = 0.42

export default function Envelope({ opening, onOpen, onOpened }) {
  const reducedMotion = useReducedMotion()
  const clipId = useId()
  const artwork = <image href={envelopeUrl} width="540" height="960" />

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
      >
        <svg
          aria-hidden="true"
          className="absolute inset-0 size-full"
          viewBox="0 0 540 960"
          preserveAspectRatio="xMidYMax slice"
        >
          <defs>
            <clipPath id={`${clipId}-flap`}>
              <path d={flapOutline} />
            </clipPath>
            <clipPath id={`${clipId}-pocket`}>
              <path
                clipRule="evenodd"
                d={`M0 -2H540V962H0Z ${pocketEdge}`}
                transform="translate(0 -2)"
              />
            </clipPath>
            <filter id={`${clipId}-feather`} x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="7" />
            </filter>
            <mask id={`${clipId}-seal-footprint`}>
              <ellipse cx="269" cy="651" rx="105" ry="123" fill="white" filter={`url(#${clipId}-feather)`} />
            </mask>
          </defs>
          {opening ? (
            <>
              <m.g
                initial={{ y: 0 }}
                animate={{ y: 960 }}
                transition={{ duration: openingDuration - pocketDelay, delay: pocketDelay, ease: liftEase }}
                onAnimationComplete={onOpened}
              >
                <g clipPath={`url(#${clipId}-pocket)`}>
                  {artwork}
                  {/* Continue the pocket fabric behind the seal as it lifts with the flap. */}
                  <g mask={`url(#${clipId}-seal-footprint)`}>
                    <rect x="146" y="526" width="246" height="270" fill="#290508" />
                    <image href={envelopeUrl} x="-193" width="540" height="960" opacity="0.35" />
                  </g>
                </g>
              </m.g>
              <m.g
                initial={{ y: 0 }}
                animate={{ y: -960 }}
                transition={{ duration: openingDuration, ease: liftEase }}
              >
                <g clipPath={`url(#${clipId}-flap)`}>{artwork}</g>
              </m.g>
            </>
          ) : artwork}
        </svg>
        <m.span
          aria-hidden="true"
          initial={false}
          animate={{ opacity: opening ? 0 : 1 }}
          transition={{ duration: 0.25 }}
          className="pointer-events-none absolute inset-x-[23%] top-[84%] block text-center font-copy text-[2.85cqw] leading-snug tracking-[0.16em] uppercase"
        >
          Click the envelope to open
        </m.span>
      </button>
    </section>
  )
}
