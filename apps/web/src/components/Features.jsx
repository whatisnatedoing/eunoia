import { FEATURES } from '../content'
import Reveal from './Reveal'
import Art from './Art'
import useInView from '../hooks/useInView'
import './Features.css'

function Card({ item, index }) {
  const [ref, seen] = useInView({ threshold: 0.35 })
  return (
    <li
      ref={ref}
      className={`fcard${seen ? ' in' : ''}`}
      style={{ '--i': index, '--tone': `var(--${item.tone})` }}
    >
      <div className="fcard__text">
        <span className="fcard__num">{String(index + 1).padStart(2, '0')}</span>
        <h3>{item.title}</h3>
        <p>{item.body}</p>
      </div>
      <div className="fcard__art">
        <Art name={item.art} />
      </div>
    </li>
  )
}

export default function Features() {
  return (
    <section id="features" className="section features">
      <div className="container">
        <Reveal className="features__head">
          <p className="eyebrow">What it does</p>
          <h2>Six small things that help on a bad day.</h2>
        </Reveal>

        <ol className="features__stack">
          {FEATURES.map((f, i) => (
            <Card key={f.title} item={f} index={i} />
          ))}
        </ol>
      </div>
    </section>
  )
}
