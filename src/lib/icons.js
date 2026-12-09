// Small drawn pictograms for each skill: original line drawings, not the tools' official logos.
// drawIcon(g, name, x, y, size, ink, accent) paints into a 2D canvas context, in a size x size box.
import { skillImages } from '../data.js'

const MONO = '"JetBrains Mono", monospace'

const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r) }
const line = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke() }
const dot = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill() }
const arrow = (g, x1, y1, x2, y2) => {
  line(g, [[x1, y1], [x2, y2]])
  const a = Math.atan2(y2 - y1, x2 - x1)
  line(g, [[x2 - 9 * Math.cos(a - 0.6), y2 - 9 * Math.sin(a - 0.6)], [x2, y2], [x2 - 9 * Math.cos(a + 0.6), y2 - 9 * Math.sin(a + 0.6)]])
}
const page = (g, A, text) => { // a script file with a folded corner
  line(g, [[22, 8], [64, 8], [80, 24], [80, 92], [22, 92], [22, 8]]); line(g, [[64, 8], [64, 24], [80, 24]])
  g.fillStyle = A; g.font = `700 26px ${MONO}`; g.textAlign = 'center'; g.fillText(text, 51, 78); g.textAlign = 'left'
  line(g, [[32, 38], [60, 38]]); line(g, [[32, 50], [70, 50]])
}

// Each icon is drawn in a 100 x 100 box with stroke = ink and fills in accent.
const ICONS = {
  react(g, I, A) { // a component tree
    g.fillStyle = A; rr(g, 34, 8, 32, 20, 5); g.fill(); g.stroke()
    rr(g, 8, 70, 30, 20, 5); g.stroke(); rr(g, 62, 70, 30, 20, 5); g.stroke()
    line(g, [[50, 28], [50, 48], [23, 48], [23, 70]]); line(g, [[50, 48], [77, 48], [77, 70]])
  },
  typescript(g, I, A) { page(g, A, 'TS') },
  javascript(g, I, A) { page(g, A, 'JS') },
  redux(g, I, A) { // one-way data loop
    for (let k = 0; k < 3; k++) {
      const a0 = k * 2.094 - 1.4, a1 = a0 + 1.6
      g.beginPath(); g.arc(50, 50, 34, a0, a1); g.stroke()
      const x = 50 + 34 * Math.cos(a1), y = 50 + 34 * Math.sin(a1), t = a1 + Math.PI / 2
      line(g, [[x - 9 * Math.cos(t - 0.6), y - 9 * Math.sin(t - 0.6)], [x, y], [x - 9 * Math.cos(t + 0.6), y - 9 * Math.sin(t + 0.6)]])
    }
    g.fillStyle = A; dot(g, 50, 50, 11)
  },
  tailwind(g, I, A) { // utility classes stacked up
    ;[[10, 16, 80], [10, 36, 52], [10, 56, 68], [10, 76, 40]].forEach(([x, y, w], k) => { rr(g, x, y, w, 10, 5); if (k === 1) { g.fillStyle = A; g.fill() } g.stroke() })
  },
  material(g, I, A) { // layered sheets
    rr(g, 30, 10, 58, 46, 6); g.stroke(); rr(g, 20, 26, 58, 46, 6); g.stroke()
    g.fillStyle = A; rr(g, 10, 42, 58, 46, 6); g.fill(); g.stroke()
  },
  html(g) { line(g, [[30, 24], [8, 50], [30, 76]]); line(g, [[70, 24], [92, 50], [70, 76]]); line(g, [[58, 18], [42, 82]]) },
  css(g, I, A) { // a rule block with colour swatches
    line(g, [[22, 12], [14, 12], [14, 44], [6, 50], [14, 56], [14, 88], [22, 88]])
    line(g, [[78, 12], [86, 12], [86, 44], [94, 50], [86, 56], [86, 88], [78, 88]])
    g.fillStyle = A; dot(g, 34, 50, 8); g.fillStyle = I; dot(g, 50, 50, 8); g.beginPath(); g.arc(66, 50, 8, 0, 7); g.stroke()
  },
  bootstrap(g, I, A) { // a 12-column grid
    rr(g, 8, 14, 84, 72, 6); g.stroke()
    g.fillStyle = A; g.fillRect(16, 24, 32, 22); g.fillRect(52, 24, 32, 22)
    for (let k = 0; k < 4; k++) g.fillRect(16 + k * 17.5, 54, 14, 22)
  },
  radix(g, I, A) { // primitives
    g.fillStyle = A; dot(g, 30, 30, 18); rr(g, 54, 12, 36, 36, 4); g.stroke()
    line(g, [[50, 56], [76, 92], [24, 92], [50, 56]])
  },
  vite(g, I, A) { g.fillStyle = A; g.beginPath(); [[58, 4], [22, 56], [48, 56], [40, 96], [80, 40], [54, 40], [58, 4]].forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.fill(); g.stroke() },
  rest(g, I, A) { // request out, response back
    arrow(g, 10, 34, 88, 34); g.strokeStyle = A; arrow(g, 90, 66, 12, 66); g.strokeStyle = I
    g.fillStyle = I; g.font = `700 15px ${MONO}`; g.fillText('GET', 34, 56)
  },
  git(g, I, A) { // branch and merge
    line(g, [[30, 10], [30, 90]]); g.beginPath(); g.moveTo(30, 30); g.bezierCurveTo(70, 34, 70, 44, 70, 50); g.bezierCurveTo(70, 60, 60, 70, 30, 72); g.stroke()
    g.fillStyle = I; dot(g, 30, 14, 7); dot(g, 30, 86, 7); g.fillStyle = A; dot(g, 70, 50, 9)
  },
  typesense(g, I, A) { // search over results
    line(g, [[8, 18], [50, 18]]); line(g, [[8, 34], [40, 34]]); line(g, [[8, 50], [30, 50]])
    g.strokeStyle = A; g.beginPath(); g.arc(60, 56, 20, 0, 7); g.stroke(); line(g, [[74, 70], [92, 88]]); g.strokeStyle = I
  },
  access(g, I, A) { // the universal access figure
    g.beginPath(); g.arc(50, 50, 42, 0, 7); g.stroke(); g.fillStyle = A; dot(g, 50, 24, 7)
    line(g, [[26, 38], [74, 38]]); line(g, [[50, 38], [50, 60]]); line(g, [[36, 80], [50, 60], [64, 80]])
  },
  perf(g, I, A) { // a gauge
    g.beginPath(); g.arc(50, 64, 40, Math.PI, 0); g.stroke()
    for (let k = 0; k <= 4; k++) { const a = Math.PI + (k / 4) * Math.PI; line(g, [[50 + 32 * Math.cos(a), 64 + 32 * Math.sin(a)], [50 + 40 * Math.cos(a), 64 + 40 * Math.sin(a)]]) }
    g.strokeStyle = A; line(g, [[50, 64], [76, 38]]); g.strokeStyle = I; g.fillStyle = I; dot(g, 50, 64, 6)
  },
  responsive(g, I, A) { // desktop, tablet, phone
    rr(g, 4, 14, 62, 44, 4); g.stroke(); line(g, [[26, 72], [44, 72]]); line(g, [[35, 58], [35, 72]])
    rr(g, 50, 36, 30, 44, 4); g.fillStyle = '#ffffff00'; g.stroke()
    g.fillStyle = A; rr(g, 76, 52, 20, 34, 4); g.fill(); g.stroke()
  },
  seo(g, I, A) { // rising results
    line(g, [[8, 90], [92, 90]]); g.fillStyle = I
    ;[[14, 66], [34, 52], [54, 38]].forEach(([x, y]) => { rr(g, x, y, 14, 90 - y, 2); g.stroke() })
    g.fillStyle = A; rr(g, 74, 22, 14, 68, 2); g.fill(); g.stroke(); g.strokeStyle = A; arrow(g, 14, 40, 60, 12); g.strokeStyle = I
  },
  browser(g, I, A) { // one page, every browser
    rr(g, 6, 14, 88, 72, 6); g.stroke(); line(g, [[6, 32], [94, 32]])
    g.fillStyle = I; dot(g, 16, 23, 3); dot(g, 26, 23, 3); dot(g, 36, 23, 3)
    g.strokeStyle = A; line(g, [[34, 60], [46, 72], [68, 46]]); g.strokeStyle = I
  },
}

// Matches any spelling used on the page ('React.js', 'REST API integration', 'Git · GitHub'...) to an icon.
const KEYS = [['react', 'react'], ['typescript', 'typescript'], ['javascript', 'javascript'], ['redux', 'redux'], ['tailwind', 'tailwind'],
  ['material', 'material'], ['html', 'html'], ['css', 'css'], ['bootstrap', 'bootstrap'], ['radix', 'radix'], ['vite', 'vite'], ['rest', 'rest'],
  ['git', 'git'], ['typesense', 'typesense'], ['access', 'access'], ['perform', 'perf'], ['responsive', 'responsive'], ['seo', 'seo'], ['browser', 'browser']]
export const iconKey = (name) => KEYS.find(([k]) => name.toLowerCase().includes(k))?.[1] ?? 'react'

export function drawIcon(g, name, x, y, size, ink, accent) {
  g.save(); g.translate(x, y); g.scale(size / 100, size / 100)
  g.strokeStyle = ink; g.fillStyle = ink; g.lineWidth = 6; g.lineCap = 'round'; g.lineJoin = 'round'
  ICONS[iconKey(name)](g, ink, accent)
  g.restore()
}

// The user's own skill pictures (data.js skillImages), loaded once. Resolves to { name: HTMLImageElement }.
let loading = null
export function loadSkillImages() {
  loading ??= Promise.all(Object.entries(skillImages).map(([name, src]) => new Promise((ok) => {
    const img = new Image(); img.onload = () => ok([name, img]); img.onerror = () => ok(null); img.src = src
  }))).then((list) => Object.fromEntries(list.filter(Boolean)))
  return loading
}
