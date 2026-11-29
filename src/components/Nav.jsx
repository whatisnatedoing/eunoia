import { useState, useEffect } from 'react'
import Logo from './Logo'
import './Nav.css'

export default function Nav() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={`nav${scrolled ? ' nav--scrolled' : ''}`}>
      <div className="container nav__bar">
        <a href="#" className="nav__logo-link" aria-label="Eunoia, back to top">
          <Logo className="nav__logo" />
        </a>

        <nav className="nav__links" aria-label="Main">
          <a href="#features" className="nav__link">What it does</a>
          <a href="#how" className="nav__link">How it works</a>
          <a href="#waitlist" className="btn nav__btn">Join the waitlist</a>
        </nav>
      </div>
    </header>
  )
}
