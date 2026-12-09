import { useEffect, useState } from 'react'
import { story } from '../lib/story'

// One line at the bottom telling visitors what they can do in this part of the story.
const POINTER = { 1: 'Move your cursor · the deck follows', 2: 'Keep scrolling', 3: 'Drag to spin the ring · hover a card', 4: 'Scroll · the camera tracks each step', 5: 'Click a project card for the case study', 6: 'Click a milestone for the full timeline', 7: 'Scroll · the camera climbs the spiral', 8: 'Click the deck to fan it and copy my email' }
const TOUCH = { 1: 'Keep scrolling', 2: 'Keep scrolling', 3: 'The skills behind the work', 4: 'How I work, step by step', 5: 'Tap "Project details" to read more', 6: 'Tap "Full details" for the timeline', 7: 'Education and certification', 8: 'Copy my email below' }

export default function Hint() {
  const [beat, setBeat] = useState('1')
  const [note, setNote] = useState('')
  useEffect(() => {
    const id = setInterval(() => setBeat(story.beat), 250)
    const onNote = (e) => { setNote(e.detail); setTimeout(() => setNote(''), 2200) }
    addEventListener('story:note', onNote)
    return () => { clearInterval(id); removeEventListener('story:note', onNote) }
  }, [])
  const touch = matchMedia('(hover: none)').matches
  return <p className="hint" role="status">{note || (touch ? TOUCH : POINTER)[beat]}</p>
}
