import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { profile } from '../data'
import { localAnswer, suggestions } from '../lib/localAnswer'

const ease = [0.22, 1, 0.36, 1]
const delay = (ms) => new Promise((r) => setTimeout(r, ms))

// Tries the AI endpoint first; returns null if it's unavailable so we can fall back.
async function askServer(messages) {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), 20000)
  try {
    const r = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages }),
      signal: ctrl.signal,
    })
    if (r.ok) {
      const data = await r.json()
      if (data.reply) return data.reply
    }
  } catch { /* offline, timeout or no backend */ }
  finally { clearTimeout(timer) }
  return null
}

function Typing() {
  return (
    <div className="msg msg-bot typing" aria-label="Typing">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          animate={{ y: [0, -4, 0], opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
        />
      ))}
    </div>
  )
}

export default function Chatbot() {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState([
    { role: 'assistant', content: `Hi, I’m ${profile.name}’s assistant. Ask me about experience, skills, projects or how to get in touch.` },
  ])
  const listRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, loading, open])

  useEffect(() => {
    if (!open) return
    inputRef.current?.focus()
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const send = async (text) => {
    const question = text.trim()
    if (!question || loading) return
    const next = [...messages, { role: 'user', content: question }]
    setMessages(next)
    setInput('')
    setLoading(true)

    let reply = await askServer(next)
    if (!reply) {
      await delay(600)
      reply = localAnswer(question)
    }
    setMessages([...next, { role: 'assistant', content: reply }])
    setLoading(false)
  }

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            className="chat-panel"
            role="dialog"
            aria-label={`Chat with ${profile.name}’s assistant`}
            initial={{ opacity: 0, scale: 0.92, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 16 }}
            transition={{ duration: 0.35, ease }}
            style={{ transformOrigin: 'bottom right' }}
          >
            <div className="chat-head">
              <div>
                <p className="chat-title">Ask about {profile.name}</p>
                <p className="chat-sub">Answers about experience, skills and projects</p>
              </div>
              <button className="chat-close" onClick={() => setOpen(false)} aria-label="Close chat">×</button>
            </div>

            <div className="chat-list" ref={listRef} aria-live="polite">
              {messages.map((m, i) => (
                <motion.div
                  key={i}
                  className={`msg ${m.role === 'user' ? 'msg-user' : 'msg-bot'}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, ease }}
                >
                  {m.content}
                </motion.div>
              ))}
              {loading && <Typing />}
              {messages.length === 1 && !loading && (
                <div className="chat-chips">
                  {suggestions.map((s) => (
                    <button key={s} onClick={() => send(s)}>{s}</button>
                  ))}
                </div>
              )}
            </div>

            <form className="chat-form" onSubmit={(e) => { e.preventDefault(); send(input) }}>
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type your question"
                maxLength={300}
                aria-label="Your question"
              />
              <button type="submit" disabled={loading || !input.trim()}>Send</button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        className="chat-fab"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? 'Close chat' : `Ask ${profile.name}’s assistant`}
        aria-expanded={open}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 220, damping: 16, delay: 0.4 }}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.94 }}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.svg
            key={open ? 'x' : 'chat'}
            width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
            initial={{ rotate: -90, opacity: 0 }}
            animate={{ rotate: 0, opacity: 1 }}
            exit={{ rotate: 90, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />}
          </motion.svg>
        </AnimatePresence>
      </motion.button>
    </>
  )
}
