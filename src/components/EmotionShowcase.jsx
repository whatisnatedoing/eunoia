import { useState } from 'react'
import { FEELINGS } from '../content'
import Reveal from './Reveal'
import Wave from './Wave'
import './EmotionShowcase.css'

export default function EmotionShowcase() {
  const [i, setI] = useState(0)
  const f = FEELINGS[i]

  return (
    <section className="mood" style={{ '--mood': `var(--${f.tone})` }}>
      <div className="container">
        <Reveal className="mood__head">
          <p className="eyebrow">What it sounds like</p>
          <h2>Pick how you feel.</h2>
          <p className="mood__sub">Here’s the kind of thing Eunoia might say back. These are examples.</p>
        </Reveal>

        <div className="mood__picker" role="group" aria-label="How do you feel?">
          {FEELINGS.map((x, k) => (
            <button
              key={x.name}
              type="button"
              className="mood__btn"
              aria-pressed={k === i}
              onClick={() => setI(k)}
            >
              {x.name}
            </button>
          ))}
        </div>

        <Wave wave={f.wave} />

        <div className="mood__reply">
          <p className="mood__text" aria-live="polite">{f.reply}</p>
          <p className="mood__suggest">
            It might suggest <strong>{f.suggestion}</strong>.
          </p>
        </div>
      </div>
    </section>
  )
}
