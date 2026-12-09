// Self-check for the Motion portfolio's story logic: `npm run check`. No browser needed.
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { buildFormations, cameraKeys, pathAt, streamZ, CRED_SLOT } from '../src/experience/layouts.js'
import { T, CUTS, REST, SECTION_IDS, stageAt, processAt, projectAt, credAt, seg } from '../src/lib/timeline.js'
import { projects, skillTags, steps, credentials } from '../src/data.js'

const STAGES = CUTS.length // formations after the first
for (const low of [false, true]) {
  const { F, N, plan, delay } = buildFormations({ low })
  assert.equal(F.length, STAGES + 1)
  F.forEach((form, k) => { assert.equal(form.length, N, `formation ${k} places every card`); form.forEach((c, i) => assert.ok(c && [c.p.x, c.p.y, c.p.z, c.s].every(Number.isFinite), `card ${i} in formation ${k}`)) })
  const count = (kind) => plan.filter((c) => c.kind === kind).length
  assert.equal(count('project'), projects.length, 'one card per project')
  assert.equal(count('skill'), skillTags.length, 'one card per skill')
  assert.equal(count('step'), steps.length, 'one card per process step')
  assert.equal(count('milestone'), credentials.length + 1)
  assert.equal(count('contact'), 1)
  for (const k of [3, 5, 6]) {
    const spots = new Set(F[k].map((c) => `${c.p.x.toFixed(3)},${c.p.y.toFixed(3)},${c.p.z.toFixed(3)}`))
    assert.equal(spots.size, N, `no two cards share a spot in formation ${k}`)
  }
  for (const k of [2, 6]) { // ring and helix: no two cards overlap
    for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
      const A = F[k][i], B = F[k][j], dy = Math.abs(A.p.y - B.p.y), dh = Math.hypot(A.p.x - B.p.x, A.p.z - B.p.z)
      assert.ok(dy >= (A.s + B.s) * 0.665 - 1e-6 || dh >= (A.s + B.s) * 0.5, `cards ${i} and ${j} overlap in formation ${k}`)
    }
  }
  const top = F[7].reduce((m, c, i) => (c.p.z > F[7][m].p.z ? i : m), 0)
  assert.equal(plan[top].kind, 'contact', 'the contact card is on top of the deck')
  assert.ok(CRED_SLOT.every((j) => j < N), 'credential slots exist on the helix')
  assert.ok(delay.every((d) => d >= 0 && d < 0.31))
  for (const portrait of [false, true]) {
    const K = cameraKeys(portrait), out = new THREE.Vector3()
    for (let i = 1; i < K.length; i++) assert.ok(K[i][0] > K[i - 1][0], `camera keys in time order at ${K[i][0]}`)
    for (let t = 0; t <= 1; t += 0.005) assert.ok(pathAt(K, t, 1, out).toArray().every(Number.isFinite))
  }
}
assert.equal(stageAt(0), 0); assert.equal(stageAt(1), STAGES)
for (let t = 0.01; t <= 1; t += 0.01) assert.ok(stageAt(t) >= stageAt(t - 0.01), 'formations only move forward with scroll')
for (let k = 1; k < T.length; k++) assert.ok(T[k] > T[k - 1])
assert.equal(SECTION_IDS.length, T.length - 1)
// Every section's settled moment sits inside its own beat, with its formation fully formed.
SECTION_IDS.forEach((id, k) => {
  assert.ok(REST[id] >= T[k] && REST[id] <= T[k + 1], `${id} settles inside its beat`)
  assert.equal(stageAt(REST[id]), k === 0 ? 0 : Math.min(STAGES, [0, 1, 2, 3, 4, 5, 6, 7][k]), `${id} is formed when it settles`)
})
for (let j = 0; j < steps.length; j++) { assert.ok(processAt(j) > T[3] && processAt(j) < T[4]); assert.equal(stageAt(processAt(j)), 3, `carousel formed at step ${j}`) }
for (let i = 0; i < projects.length; i++) {
  assert.ok(projectAt(i) > T[4] && projectAt(i) < T[5], `project ${i} sits inside the Work beat`)
  assert.equal(stageAt(projectAt(i)), 4, `the stream is formed when the camera reaches project ${i}`)
  assert.ok(streamZ(i) < 0)
}
for (let c = 0; c < credentials.length; c++) { assert.ok(credAt(c) > T[6] && credAt(c) < T[7]); assert.equal(stageAt(credAt(c)), 6, `helix formed at credential ${c}`) }
const S = [0, 100, 300, 600, 900, 1000, 1200, 1300, 1500]
for (const t of [0, 0.2, 0.55, 0.95, 1]) assert.ok(Math.abs(seg(seg(t, T, S), S, T) - t) < 1e-9, 'scroll mapping round-trips')
console.log('story checks passed')
