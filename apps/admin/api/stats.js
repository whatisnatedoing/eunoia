/** GET /api/stats  ->  { ok, stats }  (counts only, see supabase/migrations/*_admin_stats.sql) */
import { requireAdmin, rest } from './_admin.js'

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')
    return res.status(405).json({ ok: false, error: 'method_not_allowed' })
  }
  if (!(await requireAdmin(req, res))) return

  try {
    const r = await rest('rpc/admin_stats', { method: 'POST', body: '{}' })
    if (!r.ok) {
      console.error('admin stats: supabase responded', r.status, await r.text())
      return res.status(502).json({ ok: false, error: 'query_failed' })
    }
    res.setHeader('Cache-Control', 'no-store')
    return res.status(200).json({ ok: true, stats: await r.json() })
  } catch (err) {
    console.error('admin stats: request failed', err)
    return res.status(502).json({ ok: false, error: 'query_failed' })
  }
}
