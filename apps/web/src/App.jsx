import Nav from './components/Nav'
import Hero from './components/Hero'
import Features from './components/Features'
import EmotionShowcase from './components/EmotionShowcase'
import Breathe from './components/Breathe'
import HowItWorks from './components/HowItWorks'
import Note from './components/Note'
import Waitlist from './components/Waitlist'
import Footer from './components/Footer'

export default function App() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Features />
        <EmotionShowcase />
        <Breathe />
        <HowItWorks />
        <Note />
        <Waitlist />
      </main>
      <Footer />
    </>
  )
}
