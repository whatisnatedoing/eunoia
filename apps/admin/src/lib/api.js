import { supabase } from './supabase.js'

export class ApiError extends Error {
  constructor(code, status) {
    super(code)
    this.code = code
    this.status = status
  }
}

/** Calls our own /api routes with the signed-in admin's token. */
export async function api(path, init = {}) {
  const { data } = await supabase.auth.getSession()
  const token = data.session?.access_token
  const res = await fetch(path, {
    ...init,
    headers: { ...(init.headers || {}), Authorization: `Bearer ${token ?? ''}` },
  })
  let body = null
  try { body = await res.json() } catch { /* non-JSON error page */ }
  if (!res.ok || !body?.ok) throw new ApiError(body?.error || 'request_failed', res.status)
  return body
}
