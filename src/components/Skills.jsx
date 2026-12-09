import { skills } from '../data'
import { Copy, Fade, Label, Words } from './Reveal'
import SkillIcon from './SkillIcon'

export default function Skills() {
  return (
    <section id="skills" data-beat="3">
      <Copy data-hold="">
        <Label>02 · Skills</Label>
        <h2><Words text="What I build with." /></h2>
        {skills.map((g) => (
          <Fade key={g.group} className="group">
            <p className="label">{g.group}</p>
            <ul className="chips">{g.items.map((s) => <li key={s}><SkillIcon name={s} />{s}</li>)}</ul>
          </Fade>
        ))}
      </Copy>
    </section>
  )
}
