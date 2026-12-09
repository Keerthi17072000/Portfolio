import { useEffect, useState } from 'react'
import { profile } from '../data'
import { story } from '../lib/story'
import { Copy, Fade, Label, Words } from './Reveal'

const ROLL = ['feel right', 'scale', 'load fast', 'work everywhere']

// The last words of the line roll through what good interfaces do.
function Roller() {
  const [i, setI] = useState(0)
  useEffect(() => {
    if (story.reduced) return
    const id = setInterval(() => setI((x) => (x + 1) % ROLL.length), 2200)
    return () => clearInterval(id)
  }, [])
  return (
    <span className="roller" aria-live="off">
      <span className="roller-track" style={{ transform: `translateY(${-i * 1.15}em)` }}>
        {ROLL.map((w) => <span key={w}>{w}</span>)}
      </span>
    </span>
  )
}

export default function Hero() {
  return (
    <section id="intro" data-beat="1">
      <Copy className="copy hero-copy">
        <Label>{`${profile.title} · ${profile.company}`}</Label>
        <h1 className="hero-name"><Words text={profile.name} /></h1>
        <p className="hero-line" aria-label={`I build interfaces that ${ROLL.join(', ')}`}><span aria-hidden="true">I build interfaces that <Roller /></span></p>
        <Fade className="btns">
          <a className="btn solid" href="#work">View work <span aria-hidden="true">→</span></a>
          <a className="btn" href="#contact">Contact</a>
        </Fade>
      </Copy>
    </section>
  )
}
