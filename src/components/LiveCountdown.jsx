import { Fragment, useEffect, useState } from 'react'
import ScrollReveal from './ScrollReveal'
import { coordinate, position } from './DesignPage'

const wedding = Date.parse('2026-12-29T14:00:00+08:00')
const labels = ['DAYS', 'HOURS', 'MINUTES', 'SECONDS']

function getRemaining() {
  const seconds = Math.max(0, Math.floor((wedding - Date.now()) / 1000))
  return [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60]
}

export default function LiveCountdown() {
  const [values, setValues] = useState(getRemaining)
  useEffect(() => {
    const timer = setInterval(() => setValues(getRemaining()), 1000)
    return () => clearInterval(timer)
  }, [])

  return (
    <ScrollReveal style={{ ...position({ left: 234, top: 926, width: 648, height: 164 }), zIndex: 60 }} delay={0.1}>
      <div
        role="timer"
        aria-label="Time until the wedding"
        className="grid grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr] items-start text-center font-mono tabular-nums text-[#801323]"
        style={{ fontSize: coordinate(76), lineHeight: 1 }}
      >
        {labels.map((label, index) => (
          <Fragment key={label}>
            {index > 0 && <span aria-hidden="true">:</span>}
            <div>
              <span className="block">{String(values[index]).padStart(2, '0')}</span>
              <span className="block" style={{ fontSize: coordinate(23), marginTop: coordinate(29) }}>{label}</span>
            </div>
          </Fragment>
        ))}
      </div>
    </ScrollReveal>
  )
}
