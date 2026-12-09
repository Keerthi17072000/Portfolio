// Draws every card of the deck into one texture atlas. All artwork is drawn in code from the resume.
import { profile, projects, skills, skillTags, credentials, experience, steps } from '../data.js'
import { drawIcon } from '../lib/icons.js'
import { SCREEN_PX, drawProject } from './panels.js'

const SANS = '"Space Grotesk", system-ui, sans-serif'
const MONO = '"JetBrains Mono", monospace'
const PAL = [
  { bg: '#6d4aff', ink: '#ffffff', soft: 'rgba(255,255,255,.72)' }, // violet
  { bg: '#1a1622', ink: '#f4efe6', soft: 'rgba(244,239,230,.6)' }, // ink
  { bg: '#ffd36e', ink: '#1a1622', soft: 'rgba(26,22,34,.62)' }, // yellow
  { bg: '#ffffff', ink: '#1a1622', soft: 'rgba(26,22,34,.55)' }, // white
  { bg: '#e9e0cf', ink: '#1a1622', soft: 'rgba(26,22,34,.58)' }, // paper
]
const FILLER = ['</>', '{ }', '( )', '=>', '#', '%', '[ ]', '<li>', 'px', 'rem', '::', '?.', '&&', '...', '@', '++', '~', '//', '!==', '$']
const FILLER_WORDS = ['Layout', 'Grid', 'Type', 'Motion', 'Colour', 'State', 'Props', 'Hooks', 'Flexbox', 'Tokens', 'Focus', 'Hover', 'Async', 'Forms', 'Routes', 'Cache', 'Build', 'Ship', 'Review', 'Iterate']

function fit(g, text, maxW, start, weight = 500, font = SANS) {
  let size = start
  do { g.font = `${weight} ${size}px ${font}`; size -= 2 } while (g.measureText(text).width > maxW && size > 12)
  return size + 2
}
function wrap(g, text, x, y, maxW, lh) {
  let line = ''
  for (const w of text.split(' ')) {
    const t = line ? `${line} ${w}` : w
    if (g.measureText(t).width > maxW && line) { g.fillText(line, x, y); line = w; y += lh } else line = t
  }
  g.fillText(line, x, y); return y
}

// One card at (x, y) in the atlas, w x h pixels.
function drawCard(g, card, x, y, w, h, imgs) {
  const u = w / 384 // drawing is designed at 384 x 512
  const pal = card.kind === 'contact' ? PAL[1] : card.kind === 'milestone' ? PAL[2] : card.kind === 'step' ? PAL[[3, 0, 1, 4][card.i]] : PAL[(card.kind === 'skill' ? card.i : card.i + 1) % PAL.length]
  const accent = pal.bg === '#6d4aff' ? '#ffd36e' : pal.bg === '#1a1622' ? '#a08cff' : '#6d4aff'
  g.save(); g.translate(x, y); g.scale(u, u)
  g.fillStyle = pal.bg; g.fillRect(0, 0, 384, 512)
  g.fillStyle = pal.soft; g.font = `500 15px ${MONO}`
  if (card.kind === 'project') {
    const p = projects[card.i]
    g.fillText(`0${card.i + 1} / 06`, 26, 40); g.fillText(p.year.toUpperCase().slice(0, 22), 26, 488)
    const shot = document.createElement('canvas'); [shot.width, shot.height] = SCREEN_PX; drawProject(shot, p)
    g.fillStyle = '#0e0f12'; g.fillRect(26, 62, 332, 208); g.drawImage(shot, 26, 62, 332, 208)
    g.fillStyle = pal.ink; g.font = `500 38px ${SANS}`; wrap(g, p.title.replace(' · ', ' — '), 26, 330, 330, 42)
  } else if (card.kind === 'skill') {
    const name = skillTags[card.i]
    const group = skills.find((s) => s.items.some((it) => it.toLowerCase().startsWith(name.toLowerCase().split(/[ ·.]/)[0])))?.group ?? 'Toolkit'
    g.fillText(`SKILL · ${group.toUpperCase()}`.slice(0, 30), 26, 40); g.fillText(String(card.i + 1).padStart(2, '0'), 330, 488)
    // Picture panel: the user's own image if they added one, otherwise the drawn icon.
    g.fillStyle = pal.ink === '#1a1622' ? 'rgba(26,22,34,.07)' : 'rgba(255,255,255,.1)'
    g.beginPath(); g.roundRect(26, 62, 332, 262, 22); g.fill()
    const img = imgs?.[name]
    if (img) { const k = Math.min(290 / img.width, 220 / img.height); g.drawImage(img, 192 - (img.width * k) / 2, 193 - (img.height * k) / 2, img.width * k, img.height * k) }
    else drawIcon(g, name, 107, 108, 170, pal.ink, accent)
    g.fillStyle = pal.ink; const size = fit(g, name, 330, 64)
    g.font = `500 ${size}px ${SANS}`; g.fillText(name, 26, 400)
  } else if (card.kind === 'milestone') {
    const job = experience[0]
    const m = [...credentials.map((c) => [c.when, c.label, c.text]), [`${job.period.split(' – ')[0]} → now`, job.role, job.company]][card.i]
    g.fillText(`MILESTONE · 0${card.i + 1}`, 26, 40)
    g.fillStyle = card.i === 2 ? '#6d4aff' : pal.ink; g.font = `600 ${m[0].length > 6 ? 54 : 96}px ${SANS}`; g.fillText(m[0], 26, 170)
    g.fillStyle = pal.ink; g.font = `500 32px ${SANS}`; wrap(g, m[1], 26, 250, 330, 38)
    g.fillStyle = pal.soft; g.font = `400 21px ${SANS}`; wrap(g, m[2], 26, 340, 330, 28)
  } else if (card.kind === 'step') {
    const st = steps[card.i]
    g.fillText(`HOW I WORK · STEP 0${card.i + 1}`, 26, 40)
    drawIcon(g, st.icon, 238, 70, 120, pal.ink, accent)
    g.fillStyle = accent; g.font = `600 150px ${SANS}`; g.fillText(`0${card.i + 1}`, 18, 200)
    g.fillStyle = pal.ink; g.font = `500 40px ${SANS}`; const yy = wrap(g, st.title, 26, 280, 330, 44)
    g.fillStyle = pal.soft; g.font = `400 21px ${SANS}`; wrap(g, st.text, 26, yy + 46, 330, 28)
  } else if (card.kind === 'contact') {
    g.fillText('CONTACT', 26, 40)
    g.fillStyle = pal.ink; g.font = `500 54px ${SANS}`; wrap(g, 'Let’s build something.', 26, 150, 330, 60)
    g.fillStyle = '#ffd36e'; g.beginPath(); g.arc(40, 330, 10, 0, Math.PI * 2); g.fill()
    g.fillStyle = pal.ink; const size = fit(g, profile.email, 330, 24, 400, MONO); g.font = `400 ${size}px ${MONO}`; g.fillText(profile.email, 26, 390)
    const gh = profile.socials.find((s) => s.label === 'GitHub')
    if (gh) { g.fillStyle = pal.soft; g.font = `400 ${Math.min(size, 20)}px ${MONO}`; g.fillText(gh.href.replace('https://', ''), 26, 424) }
    g.fillStyle = pal.soft; g.font = `500 15px ${MONO}`; g.fillText(profile.name.toUpperCase(), 26, 488)
  } else {
    const glyph = FILLER[card.i % FILLER.length], word = FILLER_WORDS[card.i % FILLER_WORDS.length]
    g.fillText(word.toUpperCase(), 26, 40)
    g.fillStyle = pal.ink; g.font = `500 ${fit(g, glyph, 320, 200)}px ${MONO}`; g.fillText(glyph, 26, 330)
  }
  g.restore()
}

// Returns the atlas canvas and its grid size. Called again once web fonts have loaded.
export function drawAtlas(plan, cellW, imgs) {
  const cols = Math.ceil(Math.sqrt(plan.length)), rows = Math.ceil(plan.length / cols), cellH = Math.round(cellW * (512 / 384))
  const cv = document.createElement('canvas'); cv.width = cols * cellW; cv.height = rows * cellH
  const g = cv.getContext('2d')
  plan.forEach((card, i) => drawCard(g, card, (i % cols) * cellW, Math.floor(i / cols) * cellH, cellW, cellH, imgs))
  return { cv, cols, rows }
}
