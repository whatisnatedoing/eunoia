import { useEffect, useRef, useState } from 'react'

/** True once the element has scrolled into view (and stays true). */
export default function useInView(options = { threshold: 0.2 }) {
  const ref = useRef(null)
  const [seen, setSeen] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el || seen) return
    if (!('IntersectionObserver' in window)) { setSeen(true); return }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setSeen(true); io.disconnect() }
    }, options)
    io.observe(el)
    return () => io.disconnect()
  }, [seen]) // eslint-disable-line react-hooks/exhaustive-deps

  return [ref, seen]
}
