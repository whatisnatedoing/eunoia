import { useEffect, useMemo, useState } from 'react'
import { api } from '../lib/api.js'

const fmt = (iso) =>
  new Date(iso).toLocaleString(undefined, { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' })

function csvCell(v) {
  const s = String(v ?? '')
  // Stop spreadsheet formulas from running if someone signed up with "=..." as an address.
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s
  return `"${safe.replace(/"/g, '""')}"`
}

export default function Waitlist() {
  const [rows, setRows] = useState(null)
  const [error, setError] = useState('')
  const [q, setQ] = useState('')
  const [confirming, setConfirming] = useState(null)

  useEffect(() => {
    let live = true
    api('/api/waitlist')
      .then((r) => live && setRows(r.rows))
      .catch((e) => live && setError(e.code))
    return () => { live = false }
  }, [])

  const shown = useMemo(() => {
    if (!rows) return []
    const t = q.trim().toLowerCase()
    return t ? rows.filter((r) => r.email.includes(t)) : rows
  }, [rows, q])

  async function remove(id) {
    try {
      await api(`/api/waitlist?id=${encodeURIComponent(id)}`, { method: 'DELETE' })
      setRows((r) => r.filter((x) => x.id !== id))
    } catch (e) {
      setError(e.code)
    }
    setConfirming(null)
  }

  function exportCsv() {
    const lines = ['email,signed_up_at', ...shown.map((r) => `${csvCell(r.email)},${csvCell(r.created_at)}`)]
    const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/csv' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `eunoia-waitlist-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  if (error && !rows) return <p className="error">Couldn’t load the waitlist ({error}).</p>
  if (!rows) return <p className="muted">Loading…</p>

  return (
    <section className="card">
      <header className="card-head wrap">
        <h2>{rows.length.toLocaleString()} {rows.length === 1 ? 'person' : 'people'}</h2>
        <div className="tools">
          <input type="search" placeholder="Search emails" aria-label="Search emails" value={q} onChange={(e) => setQ(e.target.value)} />
          <button className="btn small" onClick={exportCsv} disabled={!shown.length}>Export CSV</button>
        </div>
      </header>
      {error && <p className="error">Something went wrong ({error}).</p>}
      {shown.length === 0 ? (
        <p className="muted">{rows.length ? 'No one matches that.' : 'No sign-ups yet.'}</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Email</th><th>Signed up</th><th><span className="sr">Actions</span></th></tr>
            </thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r.id}>
                  <td className="email">{r.email}</td>
                  <td className="muted nowrap">{fmt(r.created_at)}</td>
                  <td className="right nowrap">
                    {confirming === r.id ? (
                      <>
                        <button className="link danger" onClick={() => remove(r.id)}>Yes, remove</button>
                        <button className="link" onClick={() => setConfirming(null)}>Cancel</button>
                      </>
                    ) : (
                      <button className="link" onClick={() => setConfirming(r.id)}>Remove</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
