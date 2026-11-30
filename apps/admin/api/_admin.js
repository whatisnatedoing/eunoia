/**
 * Shared helpers for the admin API routes (Vercel serverless functions).
 * Files starting with "_" are not exposed as routes.
 *
 * Every request must carry a Supabase access token:  Authorization: Bearer <token>
 * We ask Supabase who the token belongs to, then check that email against ADMIN_EMAILS.
 * The service-role key never leaves the server.
 */

export function env() {
  const url = (process.env.SUPABASE_URL || '').replace(/\/$/, '')
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || ''
  const admins = (process.env.ADMIN_EMAILS || '')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean)
  return { url, key, admins }
}

/** Returns the admin's email, or sends a 401/403/500 and returns null. */
export async function requireAdmin(req, res) {
  const { url, key, admins } = env()
  if (!url || !key || admins.length === 0) {
    console.error('admin: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY or ADMIN_EMAILS is not set')
    res.status(500).json({ ok: false, error: 'not_configured' })
    return null
  }

  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : ''
  if (!token) {
    res.status(401).json({ ok: false, error: 'unauthorized' })
    return null
  }

  let user
  try {
    const r = await fetch(`${url}/auth/v1/user`, { headers: { apikey: key, Authorization: `Bearer ${token}` } })
    if (!r.ok) {
      res.status(401).json({ ok: false, error: 'unauthorized' })
      return null
    }
    user = await r.json()
  } catch (err) {
    console.error('admin: auth lookup failed', err)
    res.status(502).json({ ok: false, error: 'auth_unavailable' })
    return null
  }

  const email = String(user?.email || '').toLowerCase()
  const confirmed = Boolean(user?.email_confirmed_at || user?.confirmed_at)
  if (!email || !confirmed || !admins.includes(email)) {
    res.status(403).json({ ok: false, error: 'forbidden' })
    return null
  }
  return email
}

/**
 * Headers for server-to-Supabase calls. Works with either kind of server key:
 *  - new secret keys (sb_secret_...) go in `apikey` only; they are not JWTs, so they must not be sent as Bearer
 *  - legacy service_role keys (a JWT) go in both
 */
export function serviceHeaders(key) {
  return key.startsWith('sb_secret_')
    ? { apikey: key }
    : { apikey: key, Authorization: `Bearer ${key}` }
}

/** Fetch against Supabase REST with the server key. */
export function rest(path, init = {}) {
  const { url, key } = env()
  return fetch(`${url}/rest/v1/${path}`, {
    ...init,
    headers: {
      ...serviceHeaders(key),
      'Content-Type': 'application/json',
      ...(init.headers || {}),
    },
  })
}
