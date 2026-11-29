import WaitlistForm from './WaitlistForm'
import Phone from './Phone'
import './Hero.css'

export default function Hero() {
  return (
    <section className="hero">
      <div className="container hero__grid">
        <div className="hero__copy">
          <p className="hero__pill">
            <span className="hero__pulse" aria-hidden="true" />
            Waitlist is open
          </p>

          <h1 className="hero__title">
            For the days your head is too{' '}
            <em className="loud" data-text="loud.">loud.</em>
          </h1>

          <p className="hero__lede">
            Eunoia is an app for talking through what you’re feeling, by voice or in writing, and for calming
            down when it all gets to be too much. It uses AI to help you notice patterns and try small things
            that help.
          </p>

          <div className="hero__form">
            <WaitlistForm
              id="email-hero"
              note="We’re still building it. Leave your email and we’ll tell you when it’s ready."
            />
          </div>
        </div>

        <div className="hero__stage" aria-hidden="true">
          <span className="hero__orb hero__orb--a" />
          <span className="hero__orb hero__orb--b" />
          <Phone />
        </div>
      </div>
    </section>
  )
}
