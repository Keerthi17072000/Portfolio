import { useEffect, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import cardVert from './shaders/card.vert?raw'
import cardFrag from './shaders/card.frag?raw'
import { buildFormations, cameraKeys, pathAt, CARD_W, CARD_H, RING, DECK } from './layouts'
import { drawAtlas } from './cards'
import { story, toT, fromT } from '../lib/story'
import { stageAt, ease } from '../lib/timeline'
import { loadSkillImages } from '../lib/icons'
import { profile, projects, skillTags, steps } from '../data'
import { tick } from '../lib/sound'

const BG = new THREE.Color('#f4efe6')
const Y = new THREE.Vector3(0, 1, 0)
const RING_STAGE = 2, DECK_STAGE = 7
const LABEL = {
  project: (c) => `${projects[c.i].title} — open`, skill: (c) => skillTags[c.i], step: (c) => steps[c.i].title,
  milestone: () => 'Read the timeline', contact: () => 'Copy my email', filler: () => null,
}

// Reduced motion: the still frame is the story time of the copy block nearest mid-screen.
function stillFor() {
  return toT(scrollY)
}

const copyEmail = () => navigator.clipboard?.writeText(profile.email).then(
  () => dispatchEvent(new CustomEvent('story:note', { detail: 'Email copied' })),
  () => dispatchEvent(new CustomEvent('story:note', { detail: profile.email })),
)

export default function Scene({ low }) {
  const { camera, size, scene, setDpr, invalidate } = useThree()
  const deck = useMemo(() => buildFormations({ low }), [low])
  const portrait = size.width < size.height * 0.9
  const keys = useMemo(() => cameraKeys(portrait), [portrait])

  // One instanced mesh for the whole deck; one atlas texture for every card's artwork.
  const gfx = useMemo(() => {
    const geo = new THREE.PlaneGeometry(CARD_W, CARD_H, 10, 1)
    const cell = new THREE.InstancedBufferAttribute(new Float32Array(deck.N * 2), 2)
    const motion = new THREE.InstancedBufferAttribute(new Float32Array(deck.N * 3), 3)
    const hot = new THREE.InstancedBufferAttribute(new Float32Array(deck.N), 1)
    geo.setAttribute('aCell', cell); geo.setAttribute('aMotion', motion); geo.setAttribute('aHot', hot)
    const tex = new THREE.CanvasTexture(document.createElement('canvas'))
    tex.anisotropy = 8; tex.minFilter = THREE.LinearMipmapLinearFilter
    const mat = new THREE.ShaderMaterial({
      uniforms: { uAtlas: { value: tex }, uGrid: { value: new THREE.Vector2(1, 1) }, uBend: { value: 0.06 }, uFocus: { value: 10 }, uPad: { value: 0.004 } },
      vertexShader: cardVert, fragmentShader: cardFrag, side: THREE.DoubleSide, alphaToCoverage: true,
    })
    const mesh = new THREE.InstancedMesh(geo, mat, deck.N); mesh.frustumCulled = false
    let imgs = null
    const paint = () => {
      const { cv, cols, rows } = drawAtlas(deck.plan, low ? 256 : 384, imgs)
      tex.image = cv; tex.needsUpdate = true; mat.uniforms.uGrid.value.set(cols, rows)
      deck.plan.forEach((_, i) => cell.setXY(i, i % cols, rows - 1 - Math.floor(i / cols))); cell.needsUpdate = true
    }
    const withImages = (m) => { imgs = m; if (Object.keys(m).length) paint() }
    return { geo, mat, tex, mesh, motion, hot, paint, withImages, dispose: () => { geo.dispose(); mat.dispose(); tex.dispose() } }
  }, [deck, low])

  const s = useMemo(() => ({
    progress: story.target, pv: 0, vel: 0, intro: story.reduced ? 1 : 0, time: 0, tier: low ? 1 : 0, slow: 0, first: true,
    nx: 0, ny: 0, ringA: 0, ringV: 0, drag: null, moved: 0, fan: 0, pop: new Float32Array(deck.N), hover: -1,
    hotT: new Float32Array(deck.N), prev: Array.from({ length: deck.N }, () => new THREE.Vector3(NaN, 0, 0)),
    // Last drawn pose of every card and of the camera: where a nav travel starts from.
    lastP: Array.from({ length: deck.N }, () => new THREE.Vector3()), lastQ: Array.from({ length: deck.N }, () => new THREE.Quaternion()), lastS: new Float32Array(deck.N),
    jump: null, jP: Array.from({ length: deck.N }, () => new THREE.Vector3()), jQ: Array.from({ length: deck.N }, () => new THREE.Quaternion()), jS: new Float32Array(deck.N),
    jCam: new THREE.Vector3(), jLook: new THREE.Vector3(), lastLook: new THREE.Vector3(),
    look: new THREE.Vector3(), pos: new THREE.Vector3(), posB: new THREE.Vector3(), tmp: new THREE.Vector3(), scr: new THREE.Vector3(),
    q: new THREE.Quaternion(), qB: new THREE.Quaternion(), qR: new THREE.Quaternion(), qFace: new THREE.Quaternion(),
    scl: new THREE.Vector3(), m4: new THREE.Matrix4(), e: new THREE.Euler(), ray: new THREE.Raycaster(), ndc: new THREE.Vector2(),
  }), [deck, low])

  useEffect(() => {
    scene.background = BG
    story.invalidate = invalidate
    gfx.paint(); document.fonts?.ready.then(() => { gfx.paint(); invalidate() })
    loadSkillImages().then((m) => { gfx.withImages(m); invalidate() })
    return () => gfx.dispose()
  }, [scene, gfx, invalidate])

  // Nav travel: freeze where everything is now, jump the story to the destination, and blend the
  // cards and camera across in one eased flight (longer for farther trips).
  useEffect(() => {
    story.onTravel = (t) => {
      if (s.first) { s.progress = t; return }
      const span = Math.abs(t - s.progress)
      s.jump = { k: 0, dur: 1.5 + Math.min(1, span * 2.2) }
      for (let i = 0; i < deck.N; i++) { s.jP[i].copy(s.lastP[i]); s.jQ[i].copy(s.lastQ[i]); s.jS[i] = s.lastS[i] }
      s.jCam.copy(camera.position); s.jLook.copy(s.lastLook)
      s.progress = t; s.pv = 0; s.fan = 0; s.hover = -1
      document.documentElement.classList.add('traveling')
      tick()
    }
    return () => { story.onTravel = null; document.documentElement.classList.remove('traveling') }
  }, [s, deck, camera])

  // Test hook: jump to any story moment (dev builds, or ?debug in the URL).
  useEffect(() => {
    if (!import.meta.env.DEV && !location.search.includes('debug')) return
    window.__setProgress = (t) => { scrollTo(0, fromT(t)); story.target = s.progress = t; s.pv = s.vel = 0; s.intro = 1; s.jump = null; s.prev.forEach((p) => p.set(NaN, 0, 0)) }
    return () => { delete window.__setProgress }
  }, [s])

  // Drag spins the ring; a click without a drag acts on the card under the pointer. The canvas sits
  // under the page, so these come from the window and are ignored over copy and controls.
  useEffect(() => {
    const blocked = (e) => e.target.closest?.('a,button,input,textarea,dialog,.copy,.chat-panel,.chat-fab,.nav')
    const down = (e) => { if (e.pointerType !== 'mouse' || e.button !== 0 || blocked(e)) return; s.drag = { x: e.clientX }; s.moved = 0 }
    const move = (e) => {
      if (!s.drag) return
      const dx = e.clientX - s.drag.x; s.drag.x = e.clientX; s.moved += Math.abs(dx)
      if (Math.abs(stageAt(s.progress) - RING_STAGE) < 0.4) s.ringV += dx * 0.0025
    }
    const up = () => { s.drag = null }
    const click = (e) => {
      if (s.moved > 5 || blocked(e) || s.hover < 0) return
      const c = deck.plan[s.hover], st = stageAt(s.progress)
      tick()
      if (st > DECK_STAGE - 0.5) { s.fan = 1; copyEmail() }
      else if (c.kind === 'project') story.openProject(c.i)
      else if (c.kind === 'milestone') story.openInfo({ type: 'experience' })
      else if (c.kind === 'contact') copyEmail()
      else s.pop[s.hover] = 1
      invalidate()
    }
    addEventListener('pointerdown', down); addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('click', click)
    return () => { removeEventListener('pointerdown', down); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('click', click) }
  }, [s, deck, invalidate])

  // Pose of card i in formation k, with the live parts of each formation.
  function pose(k, i, out, q) {
    const c = deck.F[k][i]
    out.copy(c.p); q.copy(c.q)
    if (k === 0) { // drift and tumble; lean toward the pointer
      out.y += Math.sin(s.time * 0.5 + c.spin) * 0.25
      s.e.set(Math.sin(s.time * 0.3 + c.spin) * 0.25, s.time * 0.12 + c.spin, 0); s.qR.setFromEuler(s.e); q.multiply(s.qR)
      out.x += s.nx * (1.2 - c.p.z * 0.15); out.y -= s.ny * (0.8 - c.p.z * 0.1)
    } else if (k === 1 || k === 3 || k === 6) { // breathing
      out.y += Math.sin(s.time * 0.6 + i) * (k === 1 ? 0.06 : 0.035)
    } else if (k === RING_STAGE) {
      s.qR.setFromAxisAngle(Y, s.ringA); out.sub(RING).applyQuaternion(s.qR).add(RING); q.premultiply(s.qR)
    } else if (k === DECK_STAGE && s.fan > 0.001) { // fan the deck out from its bottom-left corner
      const j = i - deck.N / 2
      s.qR.setFromAxisAngle(s.tmp.set(0, 0, 1), -j * 0.045 * s.fan); out.sub(DECK).applyQuaternion(s.qR).add(DECK); out.x += j * 0.05 * s.fan; q.premultiply(s.qR)
    }
    return out
  }

  function pick(st) {
    const was = s.hover
    s.hover = -1
    if (story.pointer.in && !story.reduced && !s.jump && !document.querySelector('dialog[open]')) {
      s.ndc.set((story.pointer.x / innerWidth) * 2 - 1, -(story.pointer.y / innerHeight) * 2 + 1)
      s.ray.setFromCamera(s.ndc, camera)
      gfx.mesh.boundingSphere = null // the cards move every frame
      const hit = s.ray.intersectObject(gfx.mesh)[0]
      if (hit && Math.abs(st - Math.round(st)) < 0.2) s.hover = hit.instanceId
    }
    const c = s.hover >= 0 ? deck.plan[s.hover] : null
    const atDeck = st > DECK_STAGE - 0.5, draggable = Math.abs(st - RING_STAGE) < 0.4
    document.body.style.cursor = s.drag && draggable ? 'grabbing' : c && (c.kind !== 'filler' || atDeck) ? 'pointer' : draggable ? 'grab' : ''
    const tag = story.tagEls?.hover
    if (tag) {
      const text = c ? (atDeck ? 'Click to fan the deck and copy my email' : LABEL[c.kind](c)) : null
      tag.classList.toggle('on', !!text)
      if (text) { tag.textContent = text; tag.style.transform = `translate(${story.pointer.x + 16}px,${story.pointer.y + 14}px)` }
    }
    if (s.hover >= 0 && s.hover !== was) tick()
  }

  useFrame((_, rawDt) => {
    const dt = Math.min(0.05, rawDt)
    if (story.reduced) { s.progress = stillFor(); s.pv = s.vel = 0; s.intro = 1; s.time = 3 }
    else {
      s.time += dt
      if (s.intro < 1) s.intro = Math.min(1, s.intro + dt / 2.2)
      const p = story.pointer
      s.nx += (p.tx - s.nx) * Math.min(1, dt * 2.5); s.ny += (p.ty - s.ny) * Math.min(1, dt * 2.5)
      story.target = toT(scrollY)
      if (s.jump) s.pv = 0 // the travel drives the motion; scroll takes over again when it lands
      else {
        s.pv += ((story.target - s.progress) * 30 - s.pv * 11) * dt
        s.progress = Math.min(1, Math.max(0, s.progress + s.pv * dt))
      }
      s.vel += (Math.min(2, Math.abs(s.pv) * 6) - s.vel) * Math.min(1, dt * 6)
      s.ringA += s.ringV * dt * 60 + dt * 0.08; s.ringV *= Math.exp(-dt * 2.2)
      s.fan *= Math.exp(-dt * 0.6)
      for (let i = 0; i < deck.N; i++) s.pop[i] *= Math.exp(-dt * 4)
      if (s.tier < 1 && s.intro >= 1) { s.slow = s.slow * 0.97 + (dt > 1 / 38 ? 0.03 : 0); if (s.slow > 0.6) { s.tier = 1; setDpr(1) } }
    }
    // Travel progress: j is 0 at the start of a nav trip and 1 when it lands (always 1 otherwise).
    let j = 1, arc = 0
    if (s.jump) {
      s.jump.k = Math.min(1, s.jump.k + dt / s.jump.dur)
      j = s.jump.k; arc = Math.sin(Math.PI * ease(j))
      if (j > 0.72) document.documentElement.classList.remove('traveling')
      if (j >= 1) s.jump = null
    }
    const t = s.progress, motion = story.reduced ? 0 : 1
    const st = stageAt(t)
    pick(st)

    // Camera: spline, push-in on load, pointer parallax, bank and lens widening with scroll speed.
    pathAt(keys, t, 1, camera.position); pathAt(keys, t, 2, s.look)
    if (j < 1) { // fly from where we were: ease across, pulling back and up mid-flight to see the move
      const e = ease(j)
      camera.position.lerpVectors(s.jCam, camera.position, e); s.look.lerpVectors(s.jLook, s.look, e)
      s.tmp.copy(camera.position).sub(s.look).normalize()
      camera.position.addScaledVector(s.tmp, arc * 5).addScaledVector(Y, arc * 2.2)
    }
    s.lastLook.copy(s.look)
    if (s.intro < 1) camera.position.z += (1 - ease(s.intro)) * 6
    camera.position.x += s.nx * 0.4 * motion; camera.position.y -= s.ny * 0.25 * motion
    camera.lookAt(s.look)
    camera.rotateZ((THREE.MathUtils.clamp(s.pv * 0.9, -0.05, 0.05) + arc * 0.035) * motion)
    camera.fov = 35 + (Math.min(7, s.vel * 4) + arc * 6) * motion
    // Lens shift: on narrower landscape screens the copy column takes more of the width, so slide the
    // scene right (left at the end, where the contact copy sits on the right) to keep cards beside the text.
    const room = portrait ? 0 : Math.min(1, Math.max(0, (1400 - size.width) / 700)) * 0.46
    const side = 1 - 1.3 * Math.min(1, Math.max(0, (st - (DECK_STAGE - 0.5)) / 0.5))
    camera.filmOffset = -side * room * camera.getFilmWidth() * 0.5
    camera.updateProjectionMatrix(); camera.updateMatrixWorld()
    gfx.mat.uniforms.uFocus.value = camera.position.distanceTo(s.look)
    s.qFace.copy(camera.quaternion)

    // Cards: staggered morphs between formations, swooping toward the camera mid-flight.
    const k = Math.min(DECK_STAGE - 1, Math.floor(st)), f = st - k
    for (let i = 0; i < deck.N; i++) {
      const fi = ease(Math.min(1, Math.max(0, (f - deck.delay[i]) / 0.7)))
      pose(k, i, s.pos, s.q); pose(k + 1, i, s.posB, s.qB)
      s.pos.lerp(s.posB, fi); s.q.slerp(s.qB, fi)
      const A = deck.F[k][i], B = deck.F[k + 1][i]
      let sc = A.s + (B.s - A.s) * fi
      const swoop = Math.sin(fi * Math.PI)
      s.pos.addScaledVector(s.tmp.set(0, 0, 1).applyQuaternion(camera.quaternion), swoop * (1.2 + (i % 5) * 0.5))
      if (j < 1) { // travel: each card leaves a little after the last, arcing up on its way
        const ji = ease(Math.min(1, Math.max(0, (j - deck.delay[i]) / 0.7)))
        s.pos.lerpVectors(s.jP[i], s.pos, ji).addScaledVector(Y, Math.sin(ji * Math.PI) * (1 + (i % 4) * 0.6))
        s.q.slerpQuaternions(s.jQ[i], s.q, ji); sc = s.jS[i] + (sc - s.jS[i]) * ji
      }
      s.lastP[i].copy(s.pos); s.lastQ[i].copy(s.q); s.lastS[i] = sc
      // Hover: the card straightens toward the camera, lifts and grows a little; clicks pop it.
      s.hotT[i] += ((i === s.hover ? 1 : 0) - s.hotT[i]) * Math.min(1, dt * 10)
      const h = s.hotT[i] * motion
      if (h > 0.001) { s.q.slerp(s.qFace, h * 0.85); s.pos.addScaledVector(s.tmp.set(0, 0, 1).applyQuaternion(camera.quaternion), h * 0.35) }
      sc *= 1 + 0.06 * h + 0.15 * s.pop[i]
      s.scl.setScalar(sc)
      gfx.mesh.setMatrixAt(i, s.m4.compose(s.pos, s.q, s.scl))
      gfx.hot.array[i] = h
      // Motion: on-screen travel since last frame drives the blur and colour split.
      s.scr.copy(s.pos).project(camera)
      const pv = s.prev[i]
      if (Number.isNaN(pv.x)) pv.copy(s.scr)
      const dx = (s.scr.x - pv.x) * size.width * 0.5, dy = (s.scr.y - pv.y) * size.height * 0.5, sp = Math.hypot(dx, dy)
      const amt = motion * Math.min(1, sp / 40)
      gfx.motion.setXYZ(i, sp > 0.01 ? dx / sp : 0, sp > 0.01 ? dy / sp : 0, amt)
      pv.copy(s.scr)
    }
    gfx.mesh.instanceMatrix.needsUpdate = true; gfx.motion.needsUpdate = true; gfx.hot.needsUpdate = true
    if (s.first) { s.first = false; story.onReady() }
  })

  return <primitive object={gfx.mesh} />
}
