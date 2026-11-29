import { useEffect, useRef } from 'react'

/*
  A line that behaves like the mood: tall and jittery when things are loud,
  low and slow when they're not. Moves smoothly between moods.
  Stops drawing when off screen, and holds still with reduced motion.
*/
const W = 1000
const H = 150
const N = 160

function buildPath(t, p) {
  let d = ''
  for (let k = 0; k < N; k++) {
    const x = (k / (N - 1)) * W
    const u = x / W
    const base =
      0.6 * Math.sin(x * 0.012 * p.freq + t * p.speed) +
      p.jitter * (0.5 * Math.sin(x * 0.045 * p.freq - t * p.speed * 2.1) + 0.35 * Math.sin(x * 0.11 + t * p.speed * 3.3))
    const y = H / 2 + p.sag * 38 * (u - 0.5) * 2 + p.amp * base
    d += `${k ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)} `
  }
  return d
}

export default function Wave({ wave }) {
  const pathRef = useRef(null)
  const rootRef = useRef(null)
  const target = useRef(wave)
  const cur = useRef({ ...wave })
  const visible = useRef(true)
  const reduce = useRef(false)

  useEffect(() => {
    target.current = wave
    if (reduce.current && pathRef.current) {
      cur.current = { ...wave }
      pathRef.current.setAttribute('d', buildPath(0, cur.current))
    }
  }, [wave])

  useEffect(() => {
    reduce.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const path = pathRef.current
    if (reduce.current) {
      path.setAttribute('d', buildPath(0, cur.current))
      return
    }

    const io = new IntersectionObserver(([e]) => { visible.current = e.isIntersecting })
    io.observe(rootRef.current)

    let raf
    const frame = (ts) => {
      if (visible.current) {
        const c = cur.current
        const g = target.current
        for (const key in g) c[key] += (g[key] - c[key]) * 0.06
        path.setAttribute('d', buildPath(ts / 1000, c))
      }
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => { cancelAnimationFrame(raf); io.disconnect() }
  }, [])

  return (
    <div ref={rootRef} className="wave" aria-hidden="true">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
        <path ref={pathRef} />
      </svg>
    </div>
  )
}
