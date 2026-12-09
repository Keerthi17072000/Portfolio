import { useEffect, useRef } from 'react'
import { story } from '../lib/story'
import { projects, experience, credentials } from '../data'
import { SCREEN_PX, drawProject } from '../experience/panels'

// Builds what the book shows for a project or the experience timeline.
function content(item) {
  if (!item) return null
  if (item.type === 'project') {
    const p = projects[item.i]
    return { kind: 'project', p, meta: `Project 0${item.i + 1} · ${p.year}`, title: p.title, body: [p.description], chips: p.stack }
  }
  const job = experience[0]
  return { kind: 'experience', job, meta: `Experience · ${job.period}`, title: `${job.role}, ${job.company}`, list: job.points, body: [] }
}

// The page the cover reveals on the left: the project's screen, or the timeline at a glance.
function LeftPage({ c }) {
  const ref = useRef(null)
  useEffect(() => { if (c.kind === 'project' && ref.current) drawProject(ref.current, c.p) }, [c])
  if (c.kind === 'project') {
    return (
      <>
        <p className="label">{c.meta}</p>
        <canvas ref={ref} width={SCREEN_PX[0]} height={SCREEN_PX[1]} className="book-shot" aria-hidden="true" />
        {c.chips?.length > 0 && <ul className="chips">{c.chips.map((x) => <li key={x}>{x}</li>)}</ul>}
      </>
    )
  }
  return (
    <>
      <p className="label">Timeline</p>
      <ol className="book-time">
        <li><b>{c.job.period}</b><span>{c.job.role}, {c.job.company}</span></li>
        {credentials.map((x) => <li key={x.text}><b>{x.when}</b><span>{x.label}: {x.text}</span></li>)}
      </ol>
    </>
  )
}

// Native <dialog> (focus trap, Escape, backdrop) dressed as a book: the cover swings open on its spine
// to show two pages, and swings shut again before the dialog closes.
export default function ItemDialog({ item, onClose }) {
  const ref = useRef(null)
  const c = content(item)
  const shut = () => {
    const d = ref.current
    if (!d?.open || d.classList.contains('closing')) return
    if (story.reduced) return d.close()
    d.classList.add('closing')
    setTimeout(() => { d.classList.remove('closing'); d.close() }, 520)
  }
  useEffect(() => {
    const d = ref.current
    if (c && !d.open) { story.lenis?.stop(); d.showModal() }
    if (!c && d.open) d.close()
  }, [c])
  return (
    <dialog ref={ref} className="book-dialog" aria-labelledby="dlg-title"
      onCancel={(e) => { e.preventDefault(); shut() }}
      onClose={() => { story.lenis?.start(); onClose() }}
      onClick={(e) => e.target === ref.current && shut()}>
      {c && (
        <div className="book" key={c.title}>
          <section className="page right">
            <button className="dlg-close" type="button" aria-label="Close" onClick={shut}>×</button>
            <p className="label">{c.meta}</p>
            <h3 id="dlg-title">{c.title}</h3>
            {c.list && <ul className="dlg-list">{c.list.map((x) => <li key={x}>{x}</li>)}</ul>}
            {c.body.map((x) => <p key={x}>{x}</p>)}
            <div className="m-only" aria-hidden="true"><LeftPage c={c} /></div>
          </section>
          <div className="cover">
            <div className="cover-front" aria-hidden="true">
              <p className="label">{c.kind === 'project' ? 'Case study' : 'Experience'}</p>
              <b>{c.title}</b>
              <span>Keerthivasan R</span>
            </div>
            <div className="cover-back page left"><LeftPage c={c} /></div>
          </div>
        </div>
      )}
    </dialog>
  )
}
