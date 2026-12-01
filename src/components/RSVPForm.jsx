import { useRef, useState } from 'react'
import ScrollReveal from './ScrollReveal'

const draftKey = 'mars-strawberry-rsvp-draft'
const fieldClass = 'block w-full rounded border border-ink/35 bg-paper px-3 py-2 text-base leading-tight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink'

function readDraft() {
  try {
    return JSON.parse(localStorage.getItem(draftKey)) ?? {}
  } catch {
    return {}
  }
}

function focusConfirmation(heading) {
  heading?.focus()
}

export default function RSVPForm() {
  const [draft] = useState(readDraft)
  const [status, setStatus] = useState('')
  const [pending, setPending] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const sending = useRef(false)

  async function submit(event) {
    event.preventDefault()
    if (sending.current || submitted) return

    const fields = new FormData(event.currentTarget)
    const name = fields.get('name').trim()
    const contact = fields.get('contact').trim()
    if (!name || !contact) {
      setStatus('Please enter your name and contact details.')
      return
    }

    sending.current = true
    setPending(true)
    setStatus('')
    try {
      const result = await fetch('/api/rsvp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: crypto.randomUUID(),
          name,
          attending: fields.get('attending'),
          contact,
          notes: fields.get('notes').trim(),
        }),
      })
      const saved = await result.json()
      if (!result.ok || saved.ok !== true) throw new Error('RSVP submission failed')
      setSubmitted(true)
      try {
        localStorage.removeItem(draftKey)
      } catch {
        // The old draft may be inaccessible.
      }
    } catch {
      setStatus('We couldn’t save your RSVP. Please try again.')
    } finally {
      sending.current = false
      setPending(false)
    }
  }

  return (
    <ScrollReveal className="relative z-[60] mx-auto w-[70%] font-copy text-ink" delay={0.1}>
      {submitted ? (
        <div className="py-5 text-center">
          <h3 ref={focusConfirmation} tabIndex={-1} className="text-2xl font-semibold">
            Thank you!
          </h3>
          <p className="mt-1 text-lg">Your RSVP has been saved.</p>
        </div>
      ) : (
        <form onSubmit={submit} className="py-2">
          <fieldset disabled={pending} className="m-0 grid min-w-0 gap-3 border-0 p-0">
            <legend className="mb-2 text-lg font-semibold">Will you be joining us?</legend>
            <div className="grid gap-1">
              <label className="flex min-h-9 cursor-pointer items-center gap-2 leading-tight">
                <input type="radio" name="attending" value="yes" defaultChecked={draft.attendance === 'accept'} required className="accent-ink" />
                <span>Happily, I’ll be there!</span>
              </label>
              <label className="flex min-h-9 cursor-pointer items-center gap-2 leading-tight">
                <input type="radio" name="attending" value="no" defaultChecked={draft.attendance === 'decline'} required className="accent-ink" />
                <span>Sending love from afar.</span>
              </label>
            </div>
            <label className="grid gap-1 font-semibold">
              Full name
              <input type="text" name="name" autoComplete="name" required maxLength={120} defaultValue={draft.name} className={fieldClass} />
            </label>
            <label className="grid gap-1 font-semibold">
              Phone number or email
              <input type="text" name="contact" required maxLength={160} className={fieldClass} />
            </label>
            <label className="grid gap-1 font-semibold">
              Notes (optional)
              <textarea name="notes" rows={2} maxLength={1000} className={fieldClass} />
            </label>
            <button type="submit" className="min-h-11 cursor-pointer rounded bg-ink px-3 py-2 font-semibold text-paper hover:bg-burgundy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:cursor-wait">
              {pending ? 'Sending…' : 'Submit RSVP'}
            </button>
          </fieldset>
          <p role="status" className="text-center text-sm empty:hidden not-empty:mt-2">{status}</p>
        </form>
      )}
    </ScrollReveal>
  )
}
