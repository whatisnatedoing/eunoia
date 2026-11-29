import Reveal from './Reveal'
import './ManifestoStrip.css'

export default function ManifestoStrip() {
  return (
    <section className="statement">
      <div className="container statement__inner">
        <Reveal as="h2" className="statement__text">
          Not <em>therapy.</em> Not a <em>diary.</em> A companion that actually understands <em>you.</em>
        </Reveal>

        <Reveal as="p" delay={120} className="statement__sub">
          Most mental health apps feel foreign — built for someone else, somewhere else. Eunoia is built for your reality. For the moments nobody sees, for the mind that never stops.
        </Reveal>
      </div>
    </section>
  )
}
