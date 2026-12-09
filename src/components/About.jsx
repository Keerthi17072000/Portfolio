import { profile } from '../data'
import { Copy, Fade, Label, Words } from './Reveal'

export default function About() {
  return (
    <section id="about" data-beat="2">
      <Copy data-hold="">
        <Label>01 · About</Label>
        <h2><Words text="Small pieces, carefully put together." /></h2>
        <Fade as="p">{profile.statement}</Fade>
        <Fade className="stats">
          {profile.stats.map((s) => <div key={s.label}><b>{s.value}</b><span>{s.label}</span></div>)}
        </Fade>
      </Copy>
    </section>
  )
}
