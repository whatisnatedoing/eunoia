import { useEffect, useState } from 'react'
import Reveal from './Reveal'
import './Breathe.css'

/* In for 4 seconds, out for 6, six times: about a minute. */
const IN = 4000
const OUT = 6000
const ROUNDS = 6

export default function Breathe() {
  const [phase, setPhase] = useState('idle') // idle | in | out | done
  const [round, setRound] = useState(0)

  useEffect(() => {
    if (phase === 'in') {
      const t = setTimeout(() => setPhase('out'), IN)
      return () => clearTimeout(t)
    }
    if (phase === 'out') {
      const t = setTimeout(() => {
        if (round + 1 >= ROUNDS) setPhase('done')
        else { setRound((r) => r + 1); setPhase('in') }
      }, OUT)
      return () => clearTimeout(t)
    }
  }, [phase, round])

  const running = phase === 'in' || phase === 'out'
  const start = () => { setRound(0); setPhase('in') }
  const stop = () => { setPhase('idle'); setRound(0) }

  const label = { idle: 'Ready when you are', in: 'Breathe in', out: 'Breathe out', done: 'That’s a minute' }[phase]

  return (
    <section id="breathe" className="breathe">
      <div className="container breathe__grid">
        <Reveal className="breathe__copy">
          <p className="eyebrow">Try one now</p>
          <h2>Take a minute. We’ll wait.</h2>
          <p className="breathe__text">
            Here’s a small one to try while you’re here. Breathe in for four, out for six, and follow the
            circle. Six rounds is about a minute.
          </p>
          <button type="button" className="breathe__btn" onClick={running ? stop : start}>
            {running ? 'Stop' : phase === 'done' ? 'Go again' : 'Start'}
          </button>
        </Reveal>

        <div className={`orb orb--${phase}`} aria-hidden={false}>
          <div className="orb__ring" />
          <div className="orb__core" />
          <p className="orb__label" role="status" aria-live="polite">
            {label}
            {running && <span className="orb__count">Round {round + 1} of {ROUNDS}</span>}
            {phase === 'done' && <span className="orb__count">Notice how you feel.</span>}
          </p>
        </div>
      </div>
    </section>
  )
}
