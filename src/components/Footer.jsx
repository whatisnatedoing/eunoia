import Logo from './Logo'
import { FOOTER_LINKS } from '../content'
import './Footer.css'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__top">
          <p className="footer__meaning">
            Eunoia is Greek for <em>“beautiful thinking.”</em>
          </p>

          <nav className="footer__links" aria-label="Footer">
            {FOOTER_LINKS.map(([label, href]) => (
              <a key={label} href={href}>{label}</a>
            ))}
          </nav>
        </div>

        <Logo className="footer__logo" />

        <p className="footer__small">Built by Danbury. © {new Date().getFullYear()}</p>
      </div>
    </footer>
  )
}
