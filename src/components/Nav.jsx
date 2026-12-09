import { useState } from 'react'
import { profile } from '../data'
import { toggleSound } from '../lib/sound'

const links = [
  ['Skills', '#skills', 'opt'],
  ['Process', '#process', 'opt'],
  ['Work', '#work', ''],
  ['Experience', '#experience', 'opt'],
]

export default function Nav() {
  const [sound, setSound] = useState(false)
  return (
    <header className="nav">
      <a className="mark" href="#intro">{profile.name}<i>_</i></a>
      <nav aria-label="Primary">
        {links.map(([label, href, cls]) => <a key={href} className={cls} href={href}>{label}</a>)}
        <button type="button" aria-pressed={sound} onClick={() => setSound(toggleSound())}>Sound<span className="opt"> {sound ? 'on' : 'off'}</span></button>
        <a className="cta" href="#contact">Let’s talk <span aria-hidden="true">→</span></a>
      </nav>
    </header>
  )
}
