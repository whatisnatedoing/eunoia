import { useEffect, useState } from 'react'
import Mark from './Mark'
import './Phone.css'

/*
  A made-up conversation inside a phone frame, to show the feel of the app.
  It plays once, then stays put. With reduced motion it just shows the end state.
*/
const STEPS_AT = [800, 2000, 3900, 5200, 6800] // ms: user, typing, reply, choices, breathing

export default function Phone() {
  const [step, setStep] = useState(0)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setStep(5)
      return
    }
    const timers = STEPS_AT.map((ms, i) => setTimeout(() => setStep(i + 1), ms))
    return () => timers.forEach(clearTimeout)
  }, [])

  return (
    <div className="phone">
      <div className="phone__screen">
        <header className="phone__head">
          <Mark className="phone__mark" />
          <span className="phone__name">Eunoia</span>
        </header>

        <div className="phone__chat">
          {step >= 1 && <p className="bubble bubble--me">I can’t switch my brain off tonight.</p>}

          {step === 2 && (
            <p className="bubble bubble--bot bubble--typing" aria-hidden="true">
              <i /><i /><i />
            </p>
          )}

          {step >= 3 && (
            <p className="bubble bubble--bot">
              That sounds exhausting. Do you want to talk it through, or slow down first?
            </p>
          )}

          {step >= 4 && (
            <div className={`choices${step >= 5 ? ' choices--picked' : ''}`}>
              <span className="choice">Talk it through</span>
              <span className="choice choice--on">Slow down</span>
            </div>
          )}

          {step >= 5 && (
            <div className="breath">
              <span className="breath__ring" />
              <span className="breath__text">Breathe in…</span>
            </div>
          )}
        </div>

        <div className="phone__input">
          <span>Say or write what’s on your mind</span>
          <span className="phone__mic" />
        </div>
      </div>
    </div>
  )
}
