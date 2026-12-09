// Story time: 0 at the top of the page, 1 at the end. Pure helpers, safe to import in Node.

// Each section starts its beat at these times.
export const SECTION_IDS = ['intro', 'about', 'skills', 'process', 'work', 'experience', 'credentials', 'contact']
export const T = [0, 0.08, 0.18, 0.3, 0.46, 0.7, 0.79, 0.91, 1]

// Camera stops inside the long beats: process step j, project card i, credential c.
export const processAt = (j) => 0.36 + j * 0.025
export const projectAt = (i) => 0.52 + i * 0.031
export const credAt = (c) => 0.845 + c * 0.03

// Where each section is fully settled: nav buttons travel here, and its copy sits mid-screen here.
export const REST = { intro: 0, about: 0.155, skills: 0.27, process: processAt(0), work: projectAt(0), experience: 0.775, credentials: credAt(0), contact: 1 }

// Which formation the deck is in: 0 scatter, 1 cloud, 2 ring, 3 carousel, 4 stream, 5 wall, 6 helix, 7 deck.
export const CUTS = [[0.09, 0.15], [0.19, 0.25], [0.31, 0.35], [0.46, 0.51], [0.7, 0.75], [0.79, 0.835], [0.91, 0.96]]
export const stageAt = (t) => CUTS.reduce((s, [a, b]) => s + lin(a, b, t), 0)

export const clamp01 = (x) => Math.min(1, Math.max(0, x))
export function lin(a, b, x) { return clamp01((x - a) / (b - a)) }
export const ramp = (a, b, x) => { const k = lin(a, b, x); return k * k * (3 - 2 * k) }
export const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2)

// Piecewise-linear map between two increasing anchor lists.
export function seg(x, from, to) {
  let i = 0
  while (i < from.length - 2 && x > from[i + 1]) i++
  const k = clamp01((x - from[i]) / (from[i + 1] - from[i] || 1))
  return to[i] + (to[i + 1] - to[i]) * k
}
