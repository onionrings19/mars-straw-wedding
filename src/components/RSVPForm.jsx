import { useState } from 'react'
import ScrollReveal from './ScrollReveal'
import { controlArt, point } from './DesignPage'

const endpoint = import.meta.env.VITE_RSVP_ENDPOINT
const storageKey = 'mars-strawberry-rsvp-draft'
const choices = [
  ['accept', "Happily, I'll be there!"],
  ['decline', 'Sending love from afar.'],
]

function getDraft() {
  if (!endpoint) {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey))
      if (saved?.name && choices.some(([value]) => value === saved.attendance)) return saved
    } catch {
      // The form remains available when browser storage is disabled.
    }
  }
  return { name: '', attendance: '' }
}

export default function RSVPForm() {
  const [response, setResponse] = useState(getDraft)
  const [status, setStatus] = useState('')
  const [pending, setPending] = useState(false)
  const question = controlArt(10, 'rsvp-question')
  const name = controlArt(10, 'rsvp-name')
  const submitButton = controlArt(10, 'rsvp-submit')

  async function submit(event) {
    event.preventDefault()
    if (pending) return

    const entry = { ...response, name: response.name.trim() }
    if (!entry.name) {
      setStatus('Please enter your name.')
      return
    }

    if (!endpoint) {
      try {
        localStorage.setItem(storageKey, JSON.stringify(entry))
        setStatus('Draft saved on this device. RSVP delivery is unavailable.')
      } catch {
        setStatus('RSVP delivery is unavailable.')
      }
      return
    }

    setPending(true)
    setStatus('')
    try {
      const result = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(entry),
      })
      if (!result.ok) throw new Error('RSVP submission failed')
      setStatus('Thank you. Your RSVP has been sent!')
    } catch {
      setStatus('We couldn’t send your RSVP. Please try again.')
    } finally {
      setPending(false)
    }
  }

  return (
    <ScrollReveal className="pointer-events-none absolute inset-0 z-[60]" delay={0.1}>
      <form onSubmit={submit} className="relative size-full text-center font-copy font-medium text-ink">
        <fieldset className="m-0 border-0 p-0" aria-labelledby="rsvp-question">
          <legend id="rsvp-question" className="sr-only">Will you be joining us?</legend>
          <div aria-hidden="true" style={{ ...question.position, ...question.image }} />
          {choices.map(([value, label]) => {
            const choice = controlArt(10, `rsvp-${value}`)
            return (
              <label
                key={value}
                className="pointer-events-auto cursor-pointer rounded-sm has-checked:outline-1 has-focus-visible:outline-2 outline-offset-2 outline-ink"
                style={{ ...choice.position, ...choice.image }}
              >
                <input
                  type="radio"
                  name="attendance"
                  value={value}
                  required
                  checked={response.attendance === value}
                  onChange={() => setResponse(previous => ({ ...previous, attendance: value }))}
                  className="sr-only"
                />
                <span className="sr-only">{label}</span>
              </label>
            )
          })}
        </fieldset>
        <label htmlFor="guest-name" style={{ ...name.position, ...name.image }}>
          <span className="sr-only">Name</span>
        </label>
        <input
          id="guest-name"
          type="text"
          name="name"
          autoComplete="name"
          required
          maxLength={120}
          value={response.name}
          onChange={event => setResponse(previous => ({ ...previous, name: event.target.value }))}
          className="pointer-events-auto absolute left-1/2 w-[54%] -translate-x-1/2 rounded-sm border-b border-ink/30 bg-transparent px-1 text-center text-[16px] leading-none outline-ink focus:border-ink focus-visible:outline-1"
          style={{ top: point(854), height: `max(16px, ${point(40)})` }}
        />
        <button
          type="submit"
          disabled={pending}
          className="pointer-events-auto cursor-pointer rounded-sm outline-offset-2 outline-ink hover:bg-ink/5 focus-visible:outline-1 disabled:cursor-wait"
          style={{ ...submitButton.position, ...(pending ? {} : submitButton.image) }}
        >
          <span className={pending ? 'block text-[10px]' : 'sr-only'}>{pending ? 'Sending…' : 'Submit response'}</span>
        </button>
        <p
          aria-live="polite"
          className="absolute inset-x-0 mx-auto w-[72%] leading-tight"
          style={{ top: point(943), fontSize: `max(9px, ${point(19)})` }}
        >
          {status}
        </p>
      </form>
    </ScrollReveal>
  )
}
