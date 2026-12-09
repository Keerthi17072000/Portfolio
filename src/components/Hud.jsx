import { useEffect, useRef } from 'react'
import { toT } from '../lib/story'
import { T } from '../lib/timeline'

// Corner readout: section, local time where Keerthivasan works, and scroll. Written to the DOM directly.
export default function Hud() {
  const sec = useRef(null), clock = useRef(null), sc = useRef(null)
  useEffect(() => {
    const update = () => {
      const t = toT(scrollY)
      let b = 0
      while (b < T.length - 2 && t >= T[b + 1]) b++
      sec.current.textContent = `0${b + 1}/0${T.length - 1}`
      sc.current.textContent = `${Math.round(t * 100)}%`
    }
    const time = () => { clock.current.textContent = new Date().toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' }) }
    update(); time()
    const id = setInterval(time, 15000)
    addEventListener('scroll', update, { passive: true })
    return () => { clearInterval(id); removeEventListener('scroll', update) }
  }, [])
  return (
    <div className="hud" aria-hidden="true">
      <span>Section <b ref={sec} /></span>
      <span className="opt">Perambalur <b ref={clock} /> IST</span>
      <span>Scroll <b ref={sc} /></span>
    </div>
  )
}
