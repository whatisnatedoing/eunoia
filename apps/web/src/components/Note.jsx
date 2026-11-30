import Reveal from './Reveal'
import './Note.css'

/** An honest line about what Eunoia is and isn't. Important for a mental health app. */
export default function Note() {
  return (
    <section className="note">
      <div className="container">
        <Reveal className="note__card">
          <h2 className="eyebrow note__label">What this isn’t</h2>
          <p className="note__big">
            Eunoia isn’t therapy, and it isn’t a doctor.
          </p>
          <div className="note__small">
            <p>
              It’s for the everyday stuff: noticing how you feel, slowing down, trying something small.
            </p>
            <p>
              If you’re in danger, or thinking about hurting yourself, please reach out to a person: someone you
              trust, a professional, or a crisis line where you live.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
