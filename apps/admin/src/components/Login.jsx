import { useState } from 'react'
import { supabase, configured } from '../lib/supabase.js'
import Mark from './Mark.jsx'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  if (!configured) {
    return (
      <main className="login">
        <Mark className="login-mark" />
        <h1>Not set up yet.</h1>
        <p className="muted">
          Add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> to <code>apps/admin/.env</code>, then restart.
        </p>
      </main>
    )
  }

  async function signIn(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    setBusy(false)
    // One message for every failure, so it doesn't reveal which emails have accounts.
    if (error) setError('That email and password didn’t work.')
  }

  return (
    <main className="login">
      <Mark className="login-mark" />
      <h1>Eunoia <em>admin</em></h1>
      <form onSubmit={signIn}>
        <div>
          <label htmlFor="email">Email</label>
          <input id="email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <label htmlFor="password">Password</label>
          <input id="password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        <button className="btn" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
      {error && <p className="error" role="alert">{error}</p>}
    </main>
  )
}
