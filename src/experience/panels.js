// Blueprint-style interface drawn on each glass project panel (an illustration, not a screenshot).
export const SCREEN_PX = [1024, 640]
const MONO = '"JetBrains Mono", monospace'
const SANS = '"Space Grotesk", sans-serif'
const C = { line: 'rgba(233,230,223,.85)', dim: 'rgba(233,230,223,.38)', side: '#0b0d12', hot: '#a08cff', blue: 'rgba(237,233,225,.9)', fill: 'rgba(237,233,225,.08)' }

function chrome(g, W, title) {
  g.fillStyle = C.side; g.fillRect(0, 0, W, 34)
  ;['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => { g.beginPath(); g.arc(20 + i * 18, 17, 5.5, 0, 7); g.fillStyle = c; g.fill() })
  g.fillStyle = C.dim; g.font = `15px ${MONO}`; g.fillText(title, 90, 22)
}

export function drawProject(cv, project) {
  const [W, H] = SCREEN_PX, g = cv.getContext('2d')
  const R = (x, y, w, h, s = C.line, f) => { if (f) { g.fillStyle = f; g.fillRect(x, y, w, h) } g.strokeStyle = s; g.lineWidth = 2; g.strokeRect(x + 0.5, y + 0.5, w, h) }
  const Tx = (t, x, y, sz = 18, c = C.line, font = MONO) => { g.fillStyle = c; g.font = `${sz}px ${font}`; g.fillText(t, x, y) }
  const bars = (x, y, w, n, gap = 18) => { for (let k = 0; k < n; k++) { g.fillStyle = C.dim; g.fillRect(x, y + k * gap, w * (k === n - 1 ? 0.6 : 1), 6) } }
  const ring = (x, y, r, a, b, col, lw) => { g.beginPath(); g.arc(x, y, r, a, b); g.strokeStyle = col; g.lineWidth = lw; g.stroke() }
  g.clearRect(0, 0, W, H); g.fillStyle = 'rgba(14,15,18,.55)'; g.fillRect(0, 0, W, H)
  chrome(g, W, project.title.toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '') + '.app')
  g.save(); g.translate(0, 10)
  switch (project.screen) {
    case 'table':
      ;['Upload', 'Preview', 'Transform', 'Export'].forEach((s, k) => { R(40 + k * 240, 50, 220, 46, k === 1 ? C.blue : C.dim, k === 1 ? C.fill : null); Tx(`${k + 1}  ${s}`, 60 + k * 240, 80, 18, k === 1 ? C.line : C.dim) })
      R(40, 120, 300, 440, C.dim); Tx('products.csv', 64, 160); bars(64, 190, 240, 6, 30); R(64, 400, 250, 130, C.blue, C.fill); Tx('Drop file', 120, 472, 20)
      for (let r = 0; r < 9; r++) for (let c = 0; c < 4; c++) R(370 + c * 155, 120 + r * 48, 150, 44, r === 0 ? C.blue : C.dim, r === 0 ? C.fill : r === 4 && c === 2 ? 'rgba(255,106,61,.28)' : null)
      ;['sku', 'name', 'price', 'stock'].forEach((s, c) => Tx(s, 384 + c * 155, 150, 16))
      break
    case 'grid':
    case 'categories':
      R(40, 50, 200, 520, C.dim); Tx(project.screen === 'grid' ? 'Filters' : 'Categories', 60, 84)
      if (project.screen === 'grid') bars(60, 110, 150, 9, 34)
      else ['Idols', 'Vessels', 'Lamps', 'Incense'].forEach((s, k) => Tx(s, 60, 135 + k * 34, 16))
      for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) { const x = 262 + c * 182, y = 50 + r * 262; R(x, y, 168, 248, C.dim); R(x + 12, y + 12, 144, 124, C.blue, C.fill); bars(x + 12, y + 154, 130, 2, 18); R(x + 12, y + 200, 70, 30, C.line) }
      break
    case 'banner':
      R(40, 50, W - 80, 210, C.blue, C.fill); Tx('Fresh today', 80, 136, 46, C.line, SANS); bars(80, 166, 320, 2, 22); R(80, 206, 150, 34, C.line)
      for (let c = 0; c < 4; c++) { const x = 40 + c * 240; R(x, 280, 220, 290, C.dim); ring(x + 110, 372, 60, 0, 7, C.blue, 2); bars(x + 20, 464, 170, 2, 20); R(x + 20, 516, 90, 30, C.line) }
      break
    case 'quiz':
      R(40, 50, 620, 520, C.dim); Tx('Question 07 / 20', 70, 90, 18, C.dim); bars(70, 120, 540, 2, 24)
      for (let k = 0; k < 4; k++) R(70, 190 + k * 82, 560, 64, k === 2 ? C.blue : C.dim, k === 2 ? C.fill : null)
      R(690, 50, 294, 520, C.dim); ring(837, 230, 100, 0, 7, C.dim, 10); ring(837, 230, 100, -1.57, -1.57 + 6.28 * 0.35, C.blue, 10); Tx('35%', 800, 242, 34, C.line, SANS); bars(720, 390, 230, 4, 30)
      break
    default:
      R(40, 50, 320, 520, C.dim); ring(200, 260, 110, Math.PI * 0.8, Math.PI * 2.2, C.dim, 12); ring(200, 260, 110, Math.PI * 0.8, Math.PI * (0.8 + 1.4 * 0.82), C.blue, 12)
      Tx('82', 165, 275, 48, C.line, SANS); Tx('Page score', 135, 410, 18, C.dim)
      for (let k = 0; k < 7; k++) { R(390, 50 + k * 74, 594, 62, C.dim); g.fillStyle = k < 2 ? C.hot : C.blue; g.fillRect(410, 76 + k * 74, 12, 12); bars(440, 74 + k * 74, 420, 1) }
  }
  g.restore()
}
