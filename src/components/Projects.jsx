import { projects } from '../data'
import { Copy, Fade, Label } from './Reveal'

// One copy block per 3D screen; the camera reaches each screen as its block passes the middle.
export default function Projects({ onOpen }) {
  return (
    <section id="work" data-beat="5">
      <p className="label work-label">04 · Selected work</p>
      {projects.map((p, i) => (
        <Copy key={p.id} className="copy proj">
          <Label>{`0${i + 1} / 0${projects.length} · ${p.year}`}</Label>
          <h3>{p.title}</h3>
          <Fade as="p" className="sub">{p.description.split('. ')[0]}.</Fade>
          <Fade><button className="btn" type="button" onClick={() => onOpen(i)}>Project details</button></Fade>
        </Copy>
      ))}
    </section>
  )
}
