import { useEffect, useState } from 'react'
import { api } from '../lib/api.js'

const n = (v) => Number(v ?? 0).toLocaleString()

function Stat({ tone, label, value, sub }) {
  return (
    <div className="stat" style={{ background: `var(--${tone})`, color: 'var(--on-tone)' }}>
      <span className="stat-label">{label}</span>
      <span className="stat-value">{n(value)}</span>
      {sub && <span className="stat-sub">{sub}</span>}
    </div>
  )
}

function Bars({ title, data, field, tone }) {
  const max = Math.max(1, ...data.map((d) => d[field]))
  const total = data.reduce((a, d) => a + d[field], 0)
  return (
    <section className="card">
      <header className="card-head">
        <h2>{title}</h2>
        <span className="muted">{n(total)} in 14 days</span>
      </header>
      <div className="bars" role="img" aria-label={`${title}, last 14 days, ${total} total`}>
        {data.map((d) => (
          <div className="bar-col" key={d.day} title={`${d.day}: ${d[field]}`}>
            <div className="bar" style={{ height: `${Math.max(3, (d[field] / max) * 100)}%`, background: `var(--${tone})`, opacity: d[field] ? 1 : 0.35 }} />
            <span className="bar-day">{d.day.slice(8)}</span>
          </div>
        ))}
      </div>
    </section>
  )
}

export default function Overview() {
  const [stats, setStats] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let live = true
    api('/api/stats')
      .then((r) => live && setStats(r.stats))
      .catch((e) => live && setError(e.code))
    return () => { live = false }
  }, [])

  if (error) return <p className="error">Couldn’t load the numbers ({error}). Did you run the third SQL migration?</p>
  if (!stats) return <p className="muted">Loading…</p>

  return (
    <>
      <div className="stats">
        <Stat tone="lilac" label="On the waitlist" value={stats.waitlist_total} sub={`${n(stats.waitlist_7d)} this week`} />
        <Stat tone="butter" label="App accounts" value={stats.accounts_total} sub={`${n(stats.accounts_7d)} this week`} />
        <Stat tone="sage" label="Check-ins" value={stats.checkins_total} sub={`${n(stats.checkins_7d)} this week`} />
        <Stat tone="aqua" label="Active this week" value={stats.active_7d} sub="people who checked in" />
      </div>
      <div className="grid-2">
        <Bars title="Waitlist sign-ups" data={stats.daily} field="waitlist" tone="accent" />
        <Bars title="Check-ins" data={stats.daily} field="checkins" tone="coral" />
      </div>
      <p className="muted fine">Days are UTC. Counts only: what people write and feel in the app is never shown here.</p>
    </>
  )
}
