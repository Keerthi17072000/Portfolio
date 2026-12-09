// Shared, mutable state between the page and the 3D scene. Written by scroll and pointer
// handlers, read every frame by the scene. Never put this in React state: it changes per frame.
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { SECTION_IDS, T, REST, processAt, projectAt, credAt, seg } from './timeline'

export const story = {
  target: 0, // story time the scroll position asks for
  beat: '1', // section in the middle of the screen
  reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
  pointer: { x: 0, y: 0, tx: 0, ty: 0, in: false },
  S: [0, 1], A: [0, 1], // scroll offsets and the story times they map to
  lenis: null,
  openProject: () => {},
  onReady: () => {},
  invalidate: () => {},
  openInfo: () => {},
  onTravel: null, // set by the 3D scene: flies the camera to a story time
}

export const toT = (y) => seg(y, story.S, story.A)
export const fromT = (t) => seg(t, story.A, story.S)

// Scroll anchors: each section starts its beat when its top reaches mid-screen, and each copy block
// sits mid-screen exactly when the camera holds on its card. Measured, so CSS heights can change freely.
export function measureAnchors() {
  const max = Math.max(1, document.documentElement.scrollHeight - innerHeight)
  const mid = (el) => el.getBoundingClientRect().top + scrollY + el.offsetHeight / 2 - innerHeight / 2
  const pairs = [[0, 0], [max, 1]]
  SECTION_IDS.slice(1).forEach((id, k) => {
    const sec = document.getElementById(id)
    if (!sec) return
    pairs.push([sec.offsetTop - innerHeight * 0.5, T[k + 1]])
    const copy = sec.querySelector('[data-hold]')
    if (copy) pairs.push([mid(copy), REST[id]])
  })
  document.querySelectorAll('.step').forEach((el, j) => pairs.push([mid(el), processAt(j)]))
  document.querySelectorAll('.proj').forEach((el, i) => pairs.push([mid(el), projectAt(i)]))
  document.querySelectorAll('.cred').forEach((el, c) => pairs.push([mid(el), credAt(c)]))
  pairs.sort((a, b) => a[1] - b[1] || a[0] - b[0])
  const S = [], A = []
  for (const [y, t] of pairs) {
    if (A.length && t <= A[A.length - 1]) continue
    S.push(Math.min(max, Math.max(y, S.length ? S[S.length - 1] + 1 : 0))); A.push(t)
  }
  story.S = S; story.A = A
  story.target = toT(scrollY)
}

// Nav and in-page links: fade the copy, cut the scroll to the section's settled spot and let the
// scene fly the camera and the cards there, instead of fast-forwarding through every beat between.
export function goTo(id) {
  const sec = document.getElementById(id)
  if (!sec || !(id in REST)) return
  const t = REST[id], y = Math.round(fromT(t))
  if (story.reduced || !story.onTravel) {
    story.lenis ? story.lenis.scrollTo(y, { duration: 1.2 }) : scrollTo({ top: y, behavior: story.reduced ? 'auto' : 'smooth' })
  } else {
    story.onTravel(t)
    story.lenis ? story.lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo(0, y)
  }
  story.target = t
  sec.setAttribute('tabindex', '-1'); sec.focus({ preventScroll: true })
}

// Smooth scrolling, scroll-to-story mapping and beat tracking. Returns a cleanup function.
export function startScroll() {
  if (!story.reduced) story.lenis = new Lenis({ autoRaf: true, lerp: 0.07, wheelMultiplier: 0.9, touchMultiplier: 1.4 })
  const onScroll = () => { story.target = toT(scrollY) }
  const onLink = (e) => {
    const a = e.target.closest?.('a[href^="#"]')
    if (!a || e.button !== 0 || e.metaKey || e.ctrlKey) return
    const id = a.getAttribute('href').slice(1)
    if (!(id in REST)) return
    e.preventDefault(); goTo(id)
  }
  addEventListener('scroll', onScroll, { passive: true })
  addEventListener('resize', measureAnchors)
  document.addEventListener('click', onLink)
  const ro = new ResizeObserver(measureAnchors)
  ro.observe(document.querySelector('main'))
  const beats = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { story.beat = e.target.dataset.beat; story.invalidate() }
  }), { rootMargin: '-50% 0px -50% 0px' })
  document.querySelectorAll('main section').forEach((s) => beats.observe(s))
  const onPointer = (e) => {
    if (e.pointerType !== 'mouse') return
    const p = story.pointer
    p.x = e.clientX; p.y = e.clientY; p.in = true
    p.tx = e.clientX / innerWidth - 0.5; p.ty = e.clientY / innerHeight - 0.5
  }
  addEventListener('pointermove', onPointer, { passive: true })
  measureAnchors()
  return () => {
    story.lenis?.destroy(); story.lenis = null
    removeEventListener('scroll', onScroll); removeEventListener('resize', measureAnchors); removeEventListener('pointermove', onPointer)
    document.removeEventListener('click', onLink)
    ro.disconnect(); beats.disconnect()
  }
}
