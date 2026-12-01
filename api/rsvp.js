export default async function handler(request, response) {
  response.setHeader('Cache-Control', 'no-store')
  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST')
    return response.status(405).json({ ok: false })
  }

  const { code, name, attending, contact, notes = '' } = request.body ?? {}
  if (
    typeof code !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(code) ||
    typeof name !== 'string' || !name.trim() || name.length > 120 ||
    !['yes', 'no'].includes(attending) ||
    typeof contact !== 'string' || !contact.trim() || contact.length > 160 ||
    typeof notes !== 'string' || notes.length > 1000
  ) {
    return response.status(400).json({ ok: false })
  }

  const { RSVP_SCRIPT_URL, RSVP_SCRIPT_SECRET } = process.env
  if (!RSVP_SCRIPT_URL || !RSVP_SCRIPT_SECRET) {
    return response.status(503).json({ ok: false })
  }

  try {
    const result = await fetch(RSVP_SCRIPT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        secret: RSVP_SCRIPT_SECRET,
        code: code.toLowerCase(),
        name: name.trim(),
        attending,
        contact: contact.trim(),
        notes: notes.trim(),
      }),
      signal: AbortSignal.timeout(15000),
    })
    if (result.ok && (await result.json()).ok === true) {
      return response.status(200).json({ ok: true })
    }
  } catch {
    // Guests can retry with the same response code if Google is unreachable.
  }
  return response.status(502).json({ ok: false })
}
