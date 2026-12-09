import { useState } from 'react'
import { bio, profile } from '../data'
import { Copy, Fade, Label, Words } from './Reveal'

export default function Contact() {
  const [status, setStatus] = useState(`© ${new Date().getFullYear()} ${profile.name}`)
  const [user, domain] = profile.email.split('@')
  const copy = async () => {
    try { await navigator.clipboard.writeText(profile.email); setStatus('Email copied.') }
    catch { setStatus(`Copy blocked here: ${profile.email}`) }
  }
  return (
    <section id="contact" data-beat="8">
      <Copy className="copy contact-card">
        <Label>{`07 · Contact · ${bio.location}`}</Label>
        <h2><Words text="Let’s build something." /></h2>
        <Fade as="p" className="sub">Email is the fastest way to reach me.</Fade>
        <Fade as="a" className="mail" href={`mailto:${profile.email}`}>{user}<wbr />@{domain}</Fade>
        <Fade className="btns">
          <button className="btn solid" type="button" onClick={copy}>Copy email</button>
          {profile.socials.map((s) => <a key={s.label} className="btn" href={s.href} target="_blank" rel="noopener noreferrer">{s.label}</a>)}
          {bio.resume && <a className="btn" href={bio.resume} download>Download CV</a>}
        </Fade>
        <p className="foot" role="status">{status}</p>
      </Copy>
    </section>
  )
}
