import { useEffect, useRef } from 'react'
import { drawIcon } from '../lib/icons'
import { skillImages } from '../data'

// The skill's picture next to its name: the user's own image if set in data.js, otherwise the drawn icon.
export default function SkillIcon({ name, size = 26 }) {
  const ref = useRef(null)
  useEffect(() => {
    const cv = ref.current
    if (!cv) return
    const r = Math.min(2, devicePixelRatio || 1)
    cv.width = cv.height = size * r
    const g = cv.getContext('2d'); g.scale(r, r)
    drawIcon(g, name, size * 0.08, size * 0.08, size * 0.84, '#1a1622', '#6d4aff')
  }, [name, size])
  if (skillImages[name]) return <img className="sk-ic" src={skillImages[name]} width={size} height={size} alt="" />
  return <canvas ref={ref} className="sk-ic" style={{ width: size, height: size }} aria-hidden="true" />
}
