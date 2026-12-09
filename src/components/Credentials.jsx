import { credentials } from '../data'
import { story } from '../lib/story'
import { Copy, Fade, Label } from './Reveal'

// One block per credential card on the helix; the camera spirals up from one to the next.
export default function Credentials() {
  return (
    <section id="credentials" data-beat="7">
      {credentials.map((c, i) => (
        <Copy key={c.text} className="copy cred">
          <Label>{`06 · ${c.label} · ${c.when}`}</Label>
          <h3>{c.text.split(',')[0]}</h3>
          <Fade as="p" className="sub">{c.text.split(',').slice(1).join(',').trim() || c.label}</Fade>
          {i === credentials.length - 1 && <Fade><button className="btn" type="button" onClick={() => story.openInfo({ type: 'experience' })}>Full timeline</button></Fade>}
        </Copy>
      ))}
    </section>
  )
}
