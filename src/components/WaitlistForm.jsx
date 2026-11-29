import { useState } from 'react'
import './WaitlistForm.css'

/**
 * The email form. It posts JSON to /api/waitlist (see api/waitlist.js),
 * which saves the address. Used in the hero and again at the bottom of the page.
 */
export default function WaitlistForm({ id, note, tone }) {
  const [status, setStatus] = useState('idle') // idle | sending | done | error

  const onSubmit = async (e) => {
    e.preventDefault()
    setStatus('sending')
    try {
      const data = new FormData(e.currentTarget)
      const res = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: data.get('email'), botField: data.get('bot-field') }),
      })
      if (!res.ok) throw new Error(`Waitlist request failed: ${res.status}`)
      setStatus('done')
    } catch (err) {
      console.error(err)
      setStatus('error')
    }
  }

  if (status === 'done') {
    return (
      <p className={`wl-done${tone === 'dark' ? ' wl--dark' : ''}`} role="status">
        Thank you, you’re on the list. We’ll email you when there’s news.
      </p>
    )
  }

  return (
    <form
      className={`wl${tone === 'dark' ? ' wl--dark' : ''}`}
      onSubmit={onSubmit}
    >
      <p hidden>
        <label>Leave this empty: <input name="bot-field" tabIndex={-1} autoComplete="off" /></label>
      </p>

      <div className="wl__row">
        <label className="wl__label" htmlFor={id}>Your email</label>
        <input
          className="wl__input"
          id={id}
          type="email"
          name="email"
          placeholder="you@example.com"
          autoComplete="email"
          required
        />
        <button type="submit" className="btn" disabled={status === 'sending'}>
          {status === 'sending' ? 'Sending…' : 'Join the waitlist'}
        </button>
      </div>

      {status === 'error' ? (
        <p className="wl__error" role="alert">
          That didn’t go through. Please try again.
        </p>
      ) : (
        note && <p className="wl__note">{note}</p>
      )}
    </form>
  )
}
