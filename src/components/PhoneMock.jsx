import { Moon, Wind, Sparkles, Leaf, Flame, Mic, PenLine } from 'lucide-react'
import './PhoneMock.css'

const MOODS = [
  { label: 'Quiet', Icon: Moon },
  { label: 'Peace', Icon: Wind },
  { label: 'Glow', Icon: Sparkles, active: true },
  { label: 'Steady', Icon: Leaf },
  { label: 'Active', Icon: Flame },
]

const TABS = ['Home', 'Talk', 'Insights', 'Grow']

/** A static, HTML rendering of the app's home screen. Decorative only. */
export default function PhoneMock() {
  return (
    <div className="phone" role="img" aria-label="Preview of the Eunoia app home screen">
      <div className="phone__screen" aria-hidden="true">
        <div className="phone__top">
          <span className="phone__brand">Eunoia</span>
          <span className="phone__sos">SOS</span>
        </div>

        <p className="phone__q">How are you feeling right now?</p>

        <ul className="phone__moods">
          {MOODS.map(({ label, Icon, active }) => (
            <li key={label} className={active ? 'is-active' : undefined}>
              <span className="phone__mood-dot"><Icon size={15} strokeWidth={1.75} /></span>
              <span className="phone__mood-label">{label}</span>
            </li>
          ))}
        </ul>

        <div className="phone__card">
          <div className="phone__card-copy">
            <span className="phone__card-label">Daily Sanctuary</span>
            <p className="phone__card-text">You’ve taken 3 deep breaths today.</p>
            <span className="phone__card-btn">Start exercise</span>
          </div>
          <svg className="phone__ring" viewBox="0 0 100 100" fill="none">
            <circle cx="50" cy="50" r="12" />
            <circle cx="50" cy="50" r="26" />
            <circle cx="50" cy="50" r="42" />
          </svg>
        </div>

        <div className="phone__tiles">
          <div className="phone__tile">
            <Mic size={16} strokeWidth={1.75} />
            <strong>Talk it Out</strong>
            <span>Voice journaling</span>
          </div>
          <div className="phone__tile">
            <PenLine size={16} strokeWidth={1.75} />
            <strong>Reflect</strong>
            <span>Written space</span>
          </div>
        </div>

        <ul className="phone__tabs">
          {TABS.map((t, i) => (
            <li key={t} className={i === 0 ? 'is-active' : undefined}>{t}</li>
          ))}
        </ul>
      </div>
    </div>
  )
}
