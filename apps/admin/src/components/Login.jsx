import { useState } from 'react'
import { supabase, configured } from '../lib/supabase.js'
import Mark from './Mark.jsx'

export default function Login() {
  const [step, setStep] = useState('email')
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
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

  async function sendCode(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    // shouldCreateUser:false -> only people who already have an account can ask for a code.
    const { error } = await supabase.auth.signInWithOtp({ email: email.trim(), options: { shouldCreateUser: false } })
    setBusy(false)
    if (error) return setError('Could not send a code. Check the email, and that this account exists in Supabase.')
    setStep('code')
  }

  async function verify(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    const { error } = await supabase.auth.verifyOtp({ email: email.trim(), token: code.trim(), type: 'email' })
    setBusy(false)
    if (error) setError('That code did not work. It may have expired.')
  }

  return (
    <main className="login">
      <Mark className="login-mark" />
      <h1>Eunoia <em>admin</em></h1>
      {step === 'email' ? (
        <form onSubmit={sendCode}>
          <label htmlFor="email">Email</label>
          <input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          <button className="btn" disabled={busy}>{busy ? 'Sending…' : 'Send me a code'}</button>
        </form>
      ) : (
        <form onSubmit={verify}>
          <p className="muted">We sent a code to {email}.</p>
          <label htmlFor="code">Code</label>
          <input id="code" inputMode="numeric" autoComplete="one-time-code" required value={code} onChange={(e) => setCode(e.target.value)} />
          <button className="btn" disabled={busy}>{busy ? 'Checking…' : 'Sign in'}</button>
          <button type="button" className="link" onClick={() => { setStep('email'); setCode(''); setError('') }}>Use a different email</button>
        </form>
      )}
      {error && <p className="error" role="alert">{error}</p>}
    </main>
  )
}
