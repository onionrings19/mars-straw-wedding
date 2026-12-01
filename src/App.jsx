import { useEffect, useRef, useState } from 'react'
import { LazyMotion, domAnimation, MotionConfig } from 'motion/react'
import DesignPage from './components/DesignPage'
import LiveCountdown from './components/LiveCountdown'
import RSVPForm from './components/RSVPForm'
import { useBackgroundMusic } from './components/BackgroundMusic'
import Envelope from './sections/Envelope'

const pages = [
  [3, 'countdown', 'Countdown and the Museum of Us', LiveCountdown],
  [4, 'our-love', 'The Museum of Us and Our Love, Shared with you'],
  [5, 'ceremony', 'Ceremony and reception venues'],
  [6, 'colors', 'Wedding attire and colors'],
  [7, 'wardrobe', 'The Wedding Wardrobe'],
  [8, 'timeline', 'Order of Events'],
  [9, 'gifts', 'Gifts and reserved seating'],
  [10, 'rsvp', 'RSVP', RSVPForm],
]

export default function App() {
  const [phase, setPhase] = useState('closed')
  const invitation = useRef(null)
  const music = useBackgroundMusic()
  const opened = phase === 'open'

  useEffect(() => {
    if (opened) invitation.current?.focus({ preventScroll: true })
  }, [opened])

  function openEnvelope(animate) {
    music.start()
    setPhase(animate ? 'opening' : 'open')
  }

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <main className="mx-auto w-full max-w-[430px] overflow-x-clip [container-type:inline-size]">
          {music.player}
          {opened && music.control}
          <div className={`relative ${opened ? '' : 'h-svh overflow-hidden'}`}>
            <div
              ref={invitation}
              tabIndex={-1}
              inert={!opened}
              className={phase === 'closed' ? 'invisible' : undefined}
            >
              <DesignPage pageNumber={2} id="invitation" label="Mars and Strawberry’s wedding invitation" active={phase !== 'closed'} />
            </div>
            {!opened && (
              <Envelope
                opening={phase === 'opening'}
                onOpen={openEnvelope}
                onOpened={() => setPhase('open')}
              />
            )}
          </div>
          {opened && pages.map(([number, id, label, Overlay]) => (
            <DesignPage key={number} pageNumber={number} id={id} label={label}>
              {Overlay && <Overlay />}
            </DesignPage>
          ))}
        </main>
      </MotionConfig>
    </LazyMotion>
  )
}
