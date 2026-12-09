import { experience } from '../data'
import { story } from '../lib/story'
import { Copy, Fade, Label, Words } from './Reveal'

export default function Experience() {
  const job = experience[0]
  return (
    <section id="experience" data-beat="6">
      <Copy className="copy job" data-hold="">
        <Label>{`05 · Experience · ${job.period}`}</Label>
        <h2><Words text={job.role} /></h2>
        <Fade as="p" className="sub">{job.company}. {job.points[0]}</Fade>
        <Fade><button className="btn" type="button" onClick={() => story.openInfo({ type: 'experience' })}>Full details</button></Fade>
      </Copy>
    </section>
  )
}
