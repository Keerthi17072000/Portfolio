import { Fragment, useEffect, useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'
import { story } from '../lib/story'

const ease = [0.16, 1, 0.3, 1]

// A block of copy that reveals its children once it scrolls into view.
export function Copy({ children, className = 'copy', ...rest }) {
  return <motion.div className={className} initial="out" whileInView="in" viewport={{ once: true, amount: 0.25 }} {...rest}>{children}</motion.div>
}

// Headline words slide up out of a mask, one after another.
export function Words({ text }) {
  return text.split(' ').map((w, i) => (
    <Fragment key={i}>
      {i > 0 && ' '}
      <span className="w">
        <motion.i variants={{ out: { y: '105%' }, in: { y: 0, transition: { duration: 1.1, ease, delay: i * 0.07 } } }}>{w}</motion.i>
      </span>
    </Fragment>
  ))
}

export function Fade({ as = 'div', children, ...rest }) {
  const Tag = motion[as]
  return <Tag variants={{ out: { opacity: 0, y: 10 }, in: { opacity: 1, y: 0, transition: { duration: 1.1, ease, delay: 0.3 } } }} {...rest}>{children}</Tag>
}

const GLYPHS = '01<>/{}[]=;'

// Small mono label that decodes like a readout the first time it is seen.
export function Label({ children, className = 'label' }) {
  const ref = useRef(null)
  const seen = useInView(ref, { once: true, amount: 0.5 })
  const [text, setText] = useState(children)
  useEffect(() => {
    if (!seen || story.reduced) return setText(children)
    let f = 0
    const id = setInterval(() => {
      f++
      setText([...children].map((c, i) => (c === ' ' || i < f * 1.8 ? c : GLYPHS[(i * 5 + f) % GLYPHS.length])).join(''))
      if (f * 1.8 >= children.length) clearInterval(id)
    }, 26)
    return () => { clearInterval(id); setText(children) }
  }, [seen, children])
  return <p ref={ref} className={className} aria-label={children}><span aria-hidden="true">{text}</span></p>
}
