import { steps } from '../data'
import { Copy, Fade, Label, Words } from './Reveal'
import SkillIcon from './SkillIcon'

// One copy block per step card; the camera tracks sideways and holds on each card as its block passes the middle.
export default function Process() {
  return (
    <section id="process" data-beat="4">
      <div className="process-head">
        <Label>03 · How I work</Label>
        <h2><Words text="From component to shipped screen." /></h2>
      </div>
      {steps.map((st, j) => (
        <Copy key={st.title} className="copy step">
          <Label>{`Step 0${j + 1} / 0${steps.length}`}</Label>
          <h3><SkillIcon name={st.icon} size={34} /> {st.title}</h3>
          <Fade as="p" className="sub">{st.text}</Fade>
        </Copy>
      ))}
    </section>
  )
}
