// The deck: which card is which, where every card sits in each formation, and the camera path.
// Pure (no DOM), safe to import in Node.
// Formations: 0 scatter, 1 cloud, 2 ring, 3 carousel, 4 stream, 5 wall, 6 helix, 7 deck.
import * as THREE from 'three'
import { processAt, projectAt, credAt } from '../lib/timeline.js'

const v = (x, y, z) => new THREE.Vector3(x, y, z)
const qE = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z))

export const CARD_W = 1, CARD_H = 1.33
export const RING = v(1.6, 0, -1), RING_R = 3.6
export const STEP_X = [8, 14, 20, 26] // the four process cards along the carousel
export const SX = 30 // the stream, wall, helix and deck run along x = SX
export const streamZ = (i) => -4 - i * 6 // z of project card i in the stream
export const WALL = v(SX, -1.2, -40)
export const HELIX = v(SX, 0, -54), HELIX_R = 3.6
export const CRED_SLOT = [14, 30] // helix slots of the two credential cards
export const helixAt = (j) => ({ a: j * 0.5, y: -3 + j * 0.22 })
export const DECK = v(SX - 1.7, 10.5, -54)

// Card roles, in atlas order: 6 projects, 18 skills, 4 steps, 3 milestones, 1 contact, then fillers.
export function deckPlan(low) {
  const n = low ? 36 : 48
  return Array.from({ length: n }, (_, i) =>
    i < 6 ? { kind: 'project', i } : i < 24 ? { kind: 'skill', i: i - 6 } : i < 28 ? { kind: 'step', i: i - 24 }
      : i < 31 ? { kind: 'milestone', i: i - 28 } : i === 31 ? { kind: 'contact', i: 0 } : { kind: 'filler', i: i - 32 })
}

export function buildFormations({ low = false } = {}) {
  const plan = deckPlan(low), N = plan.length
  let seed = 21
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const F = [[], [], [], [], [], [], [], []]
  let strip = 0 // position along the carousel's film strips
  for (let i = 0; i < N; i++) {
    const c = plan[i]
    // 0 Scatter: a loose field around the name, tumbling
    F[0].push({ p: v((rnd() - 0.5) * 15, (rnd() - 0.5) * 8.5, -7 + rnd() * 8.5), q: qE((rnd() - 0.5) * 1.6, (rnd() - 0.5) * 1.8, (rnd() - 0.5) * 1.2), s: 0.55 + rnd() * 0.5, spin: rnd() * 6.28 })
    // 1 Cloud: gathered into a soft cluster right of the copy
    const th = i * 2.39996, y = 1 - ((i + 0.5) / N) * 2, r = Math.sqrt(1 - y * y)
    F[1].push({ p: v(2.6 + Math.cos(th) * r * 2.4, y * 2.1, Math.sin(th) * r * 1.6 - 0.5), q: qE((rnd() - 0.5) * 0.3, -0.25 + (rnd() - 0.5) * 0.4, (rnd() - 0.5) * 0.25), s: 0.6 })
    // 2 Ring: a spinning cylinder; skill cards first so they own the front
    // two staggered rows, half the deck each, spaced so no two cards overlap; skill cards centred on the front
    const row = i % 2, M = N / 2, a = ((Math.floor(i / 2) - 7.5) / M) * Math.PI * 2 + row * (Math.PI / M)
    F[2].push({ p: v(Math.sin(a) * RING_R, row ? 0.62 : -0.62, Math.cos(a) * RING_R).add(RING), q: qE(0, a, 0), s: 0.75, a })
    // 3 Carousel: the four steps large on the centre line; the rest run as two film strips above and below
    if (c.kind === 'step') F[3].push({ p: v(STEP_X[c.i], 0, -1), q: qE(0, -0.12, 0), s: 1.55 })
    else {
      const k = strip++, up = k % 2 ? 1 : -1
      F[3].push({ p: v(2 + Math.floor(k / 2) * 1.32 + (up > 0 ? 0.66 : 0), up * 2.35, -2.2), q: qE(up * 0.22, 0, 0), s: 0.9 })
    }
    // 4 Stream: project cards large along the camera path; the rest line the tunnel
    if (c.kind === 'project') {
      const side = c.i % 2 ? 1 : -1
      F[4].push({ p: v(SX + side * 0.9, 0.05, streamZ(c.i)), q: qE(0, -side * 0.28, side * 0.02), s: 1.7 })
    } else {
      const z = 2 - rnd() * 40, ang = rnd() * Math.PI * 2, rad = 3.2 + rnd() * 2.6
      F[4].push({ p: v(SX + Math.cos(ang) * rad * 1.3, Math.sin(ang) * rad * 0.7, z), q: qE((rnd() - 0.5) * 1.2, (rnd() - 0.5) * 1.2, (rnd() - 0.5) * 1.2), s: 0.5 + rnd() * 0.4 })
    }
    // 7 Deck: a neat stack above the helix, contact card on top
    const order = c.kind === 'contact' ? N : i
    F[7].push({ p: v((rnd() - 0.5) * 0.04, (rnd() - 0.5) * 0.04, order * 0.012).add(DECK), q: qE(0, 0.18, (rnd() - 0.5) * 0.08), s: 1.25 })
  }
  // 5 Wall: a tilted grid, milestones in the middle row
  const cols = low ? 6 : 8, rows = Math.ceil(N / cols)
  const mid = Math.floor(rows / 2) * cols + Math.floor(cols / 2) - 1
  const free = Array.from({ length: cols * rows }, (_, k) => k).filter((k) => k < mid || k > mid + 2)
  const tilt = qE(-0.95, 0.25, 0.05)
  let n = 0
  plan.forEach((c, ci) => {
    const slot = c.kind === 'milestone' ? mid + c.i : free[n++]
    const local = v(((slot % cols) - (cols - 1) / 2) * 1.12, (Math.floor(slot / cols) - (rows - 1) / 2) * 1.48, 0)
    F[5][ci] = { p: local.applyQuaternion(tilt).add(WALL), q: tilt.clone(), s: 1 }
  })
  // 6 Helix: a rising spiral, the two credentials at their slots, facing out
  // the slots either side of each credential stay empty, so the big cards never touch their neighbours
  const hfree = Array.from({ length: N + 4 }, (_, j) => j).filter((j) => CRED_SLOT.every((c) => Math.abs(j - c) > 1))
  let h = 0
  plan.forEach((c, ci) => {
    const j = c.kind === 'milestone' && c.i < 2 ? CRED_SLOT[c.i] : hfree[h++]
    const { a: ang, y: hy } = helixAt(j)
    F[6][ci] = { p: v(Math.sin(ang) * HELIX_R, hy, Math.cos(ang) * HELIX_R).add(HELIX), q: qE(0, ang, 0), s: CRED_SLOT.includes(j) ? 1.25 : 0.8 }
  })
  const delay = Float32Array.from({ length: N }, () => rnd() * 0.3)
  return { F, N, plan, delay }
}

// Camera path keys: [story time, position, look target].
export function cameraKeys(portrait) {
  const k = portrait ? 1.6 : 1
  const at = (t, pos, look) => [t, look.clone().add(pos.clone().sub(look).multiplyScalar(k)), look]
  const K = [
    at(0, v(0, 0, 10), v(0, 0, 0)),
    at(0.08, v(0.3, 0.1, 9.6), v(0.3, 0, 0)),
    at(0.155, v(0.4, 0.3, 8.8), v(0.9, 0, 0)),
    // Skills: crane up and orbit round the ring, settle in front of it
    at(0.2, v(-3.4, 2.6, 7.6), RING.clone()),
    at(0.235, v(-1.8, 1.8, 8.8), RING.clone()),
    at(0.27, v(-0.6, 0.9, 9.2), RING.clone()),
    at(0.3, v(1.2, 0.5, 8.4), RING.clone().add(v(0.8, 0, 0))),
    // Process: swing out, then a sideways tracking shot that holds on each step card
    at(0.33, v(4.2, 1.0, 7.4), v(6.4, 0, -1)),
  ]
  STEP_X.forEach((x, j) => K.push(at(processAt(j), v(x - 2.1, 0.15, 5.4), v(x - 1.0, 0, -1))))
  // Work: turn into the stream and dolly forward through it
  K.push(at(0.48, v(SX, 0.1, 5.5), v(SX, 0, -4)))
  for (let i = 0; i < 6; i++) {
    const side = i % 2 ? 1 : -1
    K.push(at(projectAt(i), v(SX - side * 0.35, 0.05, streamZ(i) + 4.1), v(SX + side * 0.75, 0.05, streamZ(i))))
  }
  // Experience: rise over the wall and look down on it
  K.push(
    at(0.71, v(SX, 2.2, WALL.z + 9.5), WALL.clone()),
    at(0.74, v(SX - 2.2, 2.6, WALL.z + 7.5), WALL.clone().add(v(-0.6, 0, 0))),
    at(0.775, v(SX + 2, 2.4, WALL.z + 7), WALL.clone().add(v(0.4, 0, 0))),
  )
  // Credentials: fly to the helix and climb it in a spiral, holding on each credential card
  const orbit = (ang, y, rad = HELIX_R + 6.2) => v(Math.sin(ang - 0.42) * rad, y + 0.5, Math.cos(ang - 0.42) * rad).add(HELIX)
  const aim = (ang, y) => v(Math.sin(ang) * HELIX_R * 0.55, y, Math.cos(ang) * HELIX_R * 0.55).add(HELIX)
  const c0 = helixAt(CRED_SLOT[0]), c1 = helixAt(CRED_SLOT[1])
  K.push(at(0.805, v(SX + 1, 6.5, WALL.z - 3), HELIX.clone().add(v(0, -1, 0)))) // over the wall, not through it
  K.push(at(0.83, orbit(c0.a - 1.4, c0.y - 1, HELIX_R + 8), aim(c0.a - 1.4, c0.y)))
  K.push(at(credAt(0), orbit(c0.a, c0.y), aim(c0.a, c0.y)))
  const steps = 5
  for (let s = 1; s < steps; s++) {
    const u = s / steps, ang = c0.a + (c1.a - c0.a) * u, y = c0.y + (c1.y - c0.y) * u
    K.push(at(credAt(0) + (credAt(1) - credAt(0)) * u, orbit(ang, y, HELIX_R + 7.4), aim(ang, y)))
  }
  K.push(at(credAt(1), orbit(c1.a, c1.y), aim(c1.a, c1.y)))
  // Contact: pull out above the helix and settle on the deck
  K.push(
    at(0.915, orbit(c1.a + 1, c1.y + 3, HELIX_R + 9), DECK.clone().add(v(0, -2, 0))),
    at(0.955, v(DECK.x + 0.4, DECK.y + 0.1, DECK.z + 6.6), DECK.clone().add(v(1.1, 0, 0))),
    at(1, v(DECK.x + 0.3, DECK.y, DECK.z + 6), DECK.clone().add(v(1.1, 0, 0))),
  )
  return K
}

// Catmull-Rom through timed keys; which = 1 position, 2 look target.
export function pathAt(K, t, which, out) {
  let i = 0
  while (i < K.length - 2 && t > K[i + 1][0]) i++
  const u = Math.min(1, Math.max(0, (t - K[i][0]) / (K[i + 1][0] - K[i][0])))
  const P = (j) => K[Math.max(0, Math.min(K.length - 1, j))][which]
  const a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2), u2 = u * u, u3 = u2 * u
  return out.set(0, 0, 0)
    .addScaledVector(a, -0.5 * u3 + u2 - 0.5 * u).addScaledVector(b, 1.5 * u3 - 2.5 * u2 + 1)
    .addScaledVector(c, -1.5 * u3 + 2 * u2 + 0.5 * u).addScaledVector(d, 0.5 * u3 - 0.5 * u2)
}
