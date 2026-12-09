import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { profile } from '../data'

// Loader: the name and a counter that runs up while the deck is drawn.
export default function Intro() {
  const [v, setV] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setV((x) => Math.min(96, x + 3)), 45)
    return () => clearInterval(id)
  }, [])
  return (
    <motion.div className="loader" aria-hidden="true" exit={{ opacity: 0, transition: { duration: 0.7 } }}>
      <b>{profile.name}</b>
      <span>{v}</span>
    </motion.div>
  )
}
