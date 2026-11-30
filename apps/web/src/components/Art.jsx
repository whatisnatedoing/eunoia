/*
  Small hand-built illustrations for the feature cards. Drawn in one stroke
  weight, in --on-tone, so they sit on any of the mood colours.
*/

const BAR_HEIGHTS = [10, 24, 46, 28, 70, 96, 58, 36, 18, 6, 4, 4, 6, 14, 40, 78, 104, 66, 44, 26, 12]

function Talk() {
  return (
    <svg viewBox="0 0 400 300" aria-hidden="true">
      {BAR_HEIGHTS.map((h, i) => (
        <line
          key={i}
          className="art__bar"
          style={{ '--d': (i % 7) * 0.23 }}
          x1={32 + i * 17.6}
          x2={32 + i * 17.6}
          y1={150 - h / 2}
          y2={150 + h / 2}
        />
      ))}
    </svg>
  )
}

function Reframe() {
  return (
    <svg viewBox="0 0 400 300" aria-hidden="true">
      <path
        className="art__draw"
        pathLength="1"
        d="M24 190 C 50 80, 140 60, 118 150 C 100 220, 36 230, 70 160 C 98 104, 176 110, 156 168 C 146 196, 176 196, 208 168 C 232 148, 262 150, 290 150 L 372 150"
      />
      <circle className="art__fill" cx="372" cy="150" r="9" />
    </svg>
  )
}

function Panic() {
  return (
    <svg viewBox="0 0 400 300" aria-hidden="true">
      {[132, 100, 68].map((r, i) => (
        <circle key={r} className="art__ring" style={{ '--d': i * 0.5 }} cx="200" cy="150" r={r} />
      ))}
      <circle className="art__fill" cx="200" cy="150" r="30" />
    </svg>
  )
}

function Patterns() {
  const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
  const ys = [150, 134, 112, 138, 96, 84, 214]
  const pts = ys.map((y, i) => [48 + i * 51, y])
  return (
    <svg viewBox="0 0 400 300" aria-hidden="true">
      <line className="art__thin" x1="24" x2="376" y1="150" y2="150" strokeDasharray="3 8" />
      <polyline className="art__draw" pathLength="1" points={pts.map((p) => p.join(',')).join(' ')} />
      {pts.map(([x, y], i) => (
        <circle key={i} className={i === 6 ? 'art__fill' : 'art__dot'} cx={x} cy={y} r={i === 6 ? 11 : 6} />
      ))}
      {pts.map(([x], i) => (
        <text key={i} className="art__label" x={x} y="268" textAnchor="middle">{days[i]}</text>
      ))}
    </svg>
  )
}

function Minute() {
  return (
    <svg viewBox="0 0 400 300" aria-hidden="true">
      <circle className="art__track" cx="200" cy="150" r="96" />
      <circle className="art__arc" cx="200" cy="150" r="96" pathLength="1" transform="rotate(-90 200 150)" />
      <text className="art__time" x="200" y="164" textAnchor="middle">1:00</text>
    </svg>
  )
}

function Goal() {
  return (
    <svg viewBox="0 0 400 300" aria-hidden="true">
      <path className="art__draw" pathLength="1" d="M26 246 H112 V204 H198 V162 H284 V120 H374" />
      <path className="art__thin" d="M374 120 V78 H400" strokeDasharray="3 8" />
      <circle className="art__fill art__hop" cx="241" cy="140" r="13" />
    </svg>
  )
}

const ART = { talk: Talk, reframe: Reframe, panic: Panic, patterns: Patterns, minute: Minute, goal: Goal }

export default function Art({ name }) {
  const Cmp = ART[name]
  return Cmp ? <Cmp /> : null
}
