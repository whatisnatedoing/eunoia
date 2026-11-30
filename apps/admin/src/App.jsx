import { useEffect, useState } from 'react'
import { supabase, configured } from './lib/supabase.js'
import { api, ApiError } from './lib/api.js'
import Login from './components/Login.jsx'
import Overview from './components/Overview.jsx'
import Waitlist from './components/Waitlist.jsx'
import Mark from './components/Mark.jsx'

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'waitlist', label: 'Waitlist' },
]

const readTab = () => (TABS.some((t) => `#${t.id}` === window.location.hash) ? window.location.hash.slice(1) : 'overview')

export default function App() {
  const [session, setSession] = useState(undefined) // undefined = still checking
  const [allowed, setAllowed] = useState(null) // null = checking, true/false once the server answers
  const [tab, setTab] = useState(readTab)

  useEffect(() => {
    if (!configured) return setSession(null)
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    const on = () => setTab(readTab())
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])

  // Ask the server whether this account is on the admin list before showing anything.
  useEffect(() => {
    if (!session) return setAllowed(null)
    let live = true
    api('/api/stats')
      .then(() => live && setAllowed(true))
      .catch((e) => live && setAllowed(e instanceof ApiError && e.status === 403 ? false : true))
    return () => { live = false }
  }, [session?.user?.id])

  if (session === undefined) return null
  if (!session) return <Login />

  const signOut = () => supabase.auth.signOut()

  if (allowed === false) {
    return (
      <main className="login">
        <Mark className="login-mark" />
        <h1>Not an admin.</h1>
        <p className="muted">{session.user.email} isn’t on the admin list.</p>
        <button className="btn" onClick={signOut}>Sign out</button>
      </main>
    )
  }

  return (
    <div className="shell">
      <header className="top">
        <a className="brand" href="#overview"><Mark className="brand-mark" /><span>Eunoia <em>admin</em></span></a>
        <nav aria-label="Sections">
          {TABS.map((t) => (
            <a key={t.id} href={`#${t.id}`} aria-current={tab === t.id ? 'page' : undefined}>{t.label}</a>
          ))}
        </nav>
        <div className="who">
          <span className="muted who-email">{session.user.email}</span>
          <button className="link" onClick={signOut}>Sign out</button>
        </div>
      </header>
      <main className="content">
        <h1>{TABS.find((t) => t.id === tab).label}</h1>
        {allowed === null ? <p className="muted">Loading…</p> : tab === 'overview' ? <Overview /> : <Waitlist />}
      </main>
    </div>
  )
}
