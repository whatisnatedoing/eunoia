/**
 * GET    /api/waitlist           -> { ok, rows: [{ id, email, created_at }] }  newest first
 * DELETE /api/waitlist?id=<uuid> -> { ok }
 */
import { requireAdmin, rest } from './_admin.js'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'DELETE') {
    res.setHeader('Allow', 'GET, DELETE')
    return res.status(405).json({ ok: false, error: 'method_not_allowed' })
  }
  if (!(await requireAdmin(req, res))) return

  try {
    if (req.method === 'GET') {
      const r = await rest('waitlist?select=id,email,created_at&order=created_at.desc&limit=10000')
      if (!r.ok) {
        console.error('admin waitlist: supabase responded', r.status, await r.text())
        return res.status(502).json({ ok: false, error: 'query_failed' })
      }
      res.setHeader('Cache-Control', 'no-store')
      return res.status(200).json({ ok: true, rows: await r.json() })
    }

    const id = String(req.query?.id || '')
    if (!UUID.test(id)) return res.status(400).json({ ok: false, error: 'invalid_id' })
    const r = await rest(`waitlist?id=eq.${id}`, { method: 'DELETE', headers: { Prefer: 'return=minimal' } })
    if (!r.ok) {
      console.error('admin waitlist: delete responded', r.status, await r.text())
      return res.status(502).json({ ok: false, error: 'delete_failed' })
    }
    return res.status(200).json({ ok: true })
  } catch (err) {
    console.error('admin waitlist: request failed', err)
    return res.status(502).json({ ok: false, error: 'query_failed' })
  }
}
