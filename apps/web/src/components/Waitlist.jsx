import WaitlistForm from './WaitlistForm'
import Scribble from './Scribble'
import Reveal from './Reveal'
import './Waitlist.css'

export default function Waitlist() {
  return (
    <section id="waitlist" className="waitlist">
      <div className="container">
        <Reveal className="cta">
          <div className="cta__body">
            <h2>Want to know when it’s ready?</h2>

            <p className="cta__text">
              Leave your email and we’ll write to you when Eunoia opens.
            </p>

            <div className="cta__form">
              <WaitlistForm id="email-footer" tone="dark" note="No spam." />
            </div>

            <ul className="cta__perks">
              <li>3 months of Premium free</li>
              <li>Early-access pricing</li>
              <li>A say in what we build</li>
            </ul>
          </div>

          <div className="cta__line" aria-hidden="true">
            <Scribble />
          </div>
        </Reveal>
      </div>
    </section>
  )
}
