/**
 * POST /api/waitlist   { email, botField }
 *
 * Saves a waitlist email to Supabase. Runs as a Vercel serverless function.
 * Needs two environment variables in Vercel (Project Settings > Environment Variables):
 *   SUPABASE_URL                e.g. https://abcdxyz.supabase.co
 *   SUPABASE_SERVICE_ROLE_KEY   a server key: the new secret key (sb_secret_...) or the legacy service_role key.
 *                               Server only, never in the browser.
 *
 * `botField` is a honeypot field that real people never see or fill in.
 */

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ ok: false, error: 'method_not_allowed' })
  }

  const body = typeof req.body === 'string' ? safeParse(req.body) : req.body || {}

  // Bots fill in the hidden field. Pretend it worked and save nothing.
  if (body.botField) return res.status(200).json({ ok: true })

  const email = String(body.email || '').trim().toLowerCase()
  if (!email || email.length > 254 || !EMAIL.test(email)) {
    return res.status(400).json({ ok: false, error: 'invalid_email' })
  }

  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) {
    console.error('waitlist: SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY is not set')
    return res.status(500).json({ ok: false, error: 'not_configured' })
  }

  try {
    const r = await fetch(`${url.replace(/\/$/, '')}/rest/v1/waitlist?on_conflict=email`, {
      method: 'POST',
      headers: {
        apikey: key,
        // New secret keys (sb_secret_...) aren't JWTs, so they go in `apikey` only.
        // The older service_role key is a JWT and is also sent as Bearer.
        ...(key.startsWith('sb_secret_') ? {} : { Authorization: `Bearer ${key}` }),
        'Content-Type': 'application/json',
        // Signing up twice is fine: ignore the duplicate and still say yes.
        Prefer: 'resolution=ignore-duplicates,return=minimal',
      },
      body: JSON.stringify({ email }),
    })

    if (!r.ok) {
      console.error('waitlist: supabase responded', r.status, await r.text())
      return res.status(502).json({ ok: false, error: 'save_failed' })
    }
    return res.status(200).json({ ok: true })
  } catch (err) {
    console.error('waitlist: request failed', err)
    return res.status(502).json({ ok: false, error: 'save_failed' })
  }
}

function safeParse(s) {
  try { return JSON.parse(s) } catch { return {} }
}
