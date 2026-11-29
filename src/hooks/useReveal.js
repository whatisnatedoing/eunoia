import { useEffect, useRef } from 'react'

/**
 * Adds the `in` class to the element once it scrolls into view.
 * Pair with the `.reveal` class (see styles/base.css).
 * Falls back to visible if IntersectionObserver is unavailable.
 */
export default function useReveal() {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (typeof IntersectionObserver === 'undefined') {
      el.classList.add('in')
      return
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add('in')
          io.disconnect()
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return ref
}
