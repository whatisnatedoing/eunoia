import { DAY } from '../content'
import Reveal from './Reveal'
import './HowItWorks.css'

export default function HowItWorks() {
  return (
    <section id="how" className="section how">
      <div className="container">
        <Reveal className="how__head">
          <p className="eyebrow">How it works</p>
          <h2>How it fits into a day.</h2>
          <p className="how__intro">It’s built to take a minute or less, so it still works on a bad day.</p>
        </Reveal>

        <ol className="how__list">
          {DAY.map((d, i) => (
            <Reveal as="li" key={d.when} delay={i * 0.12} className="how__item">
              <h3><em>{d.when}</em></h3>
              <p>{d.text}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  )
}
