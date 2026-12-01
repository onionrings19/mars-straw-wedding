import { useEffect, useState } from 'react'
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
    <ScrollReveal style={{ ...position({ left: 230, top: 914, width: 620, height: 184 }), zIndex: 60 }} delay={0.1}>
      <div role="timer" aria-label="Time until the wedding" className="grid h-full grid-cols-4 text-center font-mono tabular-nums text-[#801323]">
        {labels.map((label, index) => (
          <div key={label} className="relative">
            <span className="block leading-none" style={{ fontSize: coordinate(76) }}>{String(values[index]).padStart(2, '0')}</span>
            <span className="block leading-none" style={{ fontSize: coordinate(23), marginTop: coordinate(22) }}>{label}</span>
            {index < 3 && <span aria-hidden="true" className="absolute top-0 leading-none" style={{ right: coordinate(-15), fontSize: coordinate(70) }}>:</span>}
          </div>
        ))}
      </div>
    </ScrollReveal>
  )
}
