import { lazy, Suspense, useEffect, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import Intro from './components/Intro'
import Nav from './components/Nav'
import Hud from './components/Hud'
import Hero from './components/Hero'
import About from './components/About'
import Skills from './components/Skills'
import Process from './components/Process'
import Projects from './components/Projects'
import Experience from './components/Experience'
import Credentials from './components/Credentials'
import Contact from './components/Contact'
import ItemDialog from './components/ItemDialog'
import Chatbot from './components/Chatbot'
import Hint from './components/Hint'
import { startScroll, story } from './lib/story'
import { tick } from './lib/sound'

// The 3D scene loads after the text, so the page is readable while Three.js arrives.
const Studio = lazy(() => import('./experience/Experience'))
const webgl = (() => { try { return !!document.createElement('canvas').getContext('webgl2') } catch { return false } })()

export default function App() {
  const [ready, setReady] = useState(false)
  const [noGL, setNoGL] = useState(!webgl)
  const [item, setItem] = useState(null)

  useEffect(() => startScroll(), [])
  useEffect(() => {
    story.openProject = (i) => setItem({ type: 'project', i })
    story.openInfo = setItem
    story.onReady = () => setReady(true)
    const t = setTimeout(() => setReady(true), 6000) // never leave the loader up if the scene is slow
    const onOver = (e) => e.target.closest?.('a,button') && tick()
    document.addEventListener('pointerover', onOver)
    return () => { clearTimeout(t); document.removeEventListener('pointerover', onOver) }
  }, [])
  useEffect(() => { if (noGL) setReady(true) }, [noGL])

  return (
    <>
      <AnimatePresence>{!ready && <Intro key="intro" />}</AnimatePresence>
      {noGL ? <div className="stage-fallback" aria-hidden="true" /> : <Suspense fallback={null}><Studio onFail={() => setNoGL(true)} /></Suspense>}
      <Nav />
      <Hud />
      <main>
        <Hero />
        <About />
        <Skills />
        <Process />
        <Projects onOpen={story.openProject} />
        <Experience />
        <Credentials />
        <Contact />
      </main>
      <ItemDialog item={item} onClose={() => setItem(null)} />
      <Hint />
      {ready && <Chatbot />}
    </>
  )
}
