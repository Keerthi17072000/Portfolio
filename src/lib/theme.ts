export type Mode = 'light' | 'dark' | 'auto'

export interface ThemeState {
  mode: Mode
  preset: string // preset id, or 'custom' once a picker was used
  acc: string
  acc2: string
  bg: string | null // null = the background of the current mode
}

export interface Preset {
  id: string
  label: string
  acc: string
  acc2: string
  bg: { light: string | null; dark: string | null } // null = mode default
  blobs?: [string, string, string] // pastel blobs of the original look
}

export const PRESETS: Preset[] = [
  { id: 'indigo', label: 'Indigo', acc: '#3730a3', acc2: '#b4400f', bg: { light: null, dark: null }, blobs: ['#a5b4fc', '#fdba74', '#fda4af'] },
  { id: 'lime', label: 'Lime', acc: '#6d9a00', acc2: '#7c5cff', bg: { light: '#f4f6ea', dark: '#0a0a0b' } },
  { id: 'violet', label: 'Violet', acc: '#7c3aed', acc2: '#db2777', bg: { light: '#f5f2fb', dark: '#0d0b14' } },
  { id: 'ocean', label: 'Ocean', acc: '#0369a1', acc2: '#0d9488', bg: { light: '#eef5f8', dark: '#071218' } },
  { id: 'sunset', label: 'Sunset', acc: '#c2410c', acc2: '#be185d', bg: { light: '#fbf3ee', dark: '#150c0a' } },
  { id: 'forest', label: 'Forest', acc: '#15803d', acc2: '#a16207', bg: { light: '#f0f5ef', dark: '#08120b' } },
  { id: 'rose', label: 'Rose', acc: '#e11d48', acc2: '#9333ea', bg: { light: '#fbf0f2', dark: '#16090d' } },
  { id: 'midnight', label: 'Midnight', acc: '#4f46e5', acc2: '#06b6d4', bg: { light: '#eef0fa', dark: '#06081a' } },
  { id: 'slate', label: 'Slate', acc: '#64748b', acc2: '#0ea5e9', bg: { light: '#f4f4f5', dark: '#09090b' } },
  { id: 'gold', label: 'Gold', acc: '#a16207', acc2: '#0f766e', bg: { light: '#faf6e9', dark: '#120f05' } },
  { id: 'teal', label: 'Teal', acc: '#0f766e', acc2: '#c026d3', bg: { light: '#eef6f5', dark: '#061312' } },
  { id: 'crimson', label: 'Crimson', acc: '#b91c1c', acc2: '#1d4ed8', bg: { light: '#fbf1f1', dark: '#140808' } },
  { id: 'lavender', label: 'Lavender', acc: '#8b5cf6', acc2: '#ec4899', bg: { light: '#f6f3fd', dark: '#0e0b18' } },
  { id: 'mint', label: 'Mint', acc: '#059669', acc2: '#2563eb', bg: { light: '#eefaf5', dark: '#06130e' } },
  { id: 'amber', label: 'Amber', acc: '#d97706', acc2: '#7c3aed', bg: { light: '#fcf6e8', dark: '#150e04' } },
  { id: 'cherry', label: 'Cherry', acc: '#be123c', acc2: '#0e7490', bg: { light: '#fbeff2', dark: '#15060a' } },
  { id: 'coral', label: 'Coral', acc: '#ea580c', acc2: '#0891b2', bg: { light: '#fcf2ec', dark: '#150d09' } },
]

export const DEFAULT_THEME: ThemeState = { mode: 'light', preset: 'indigo', acc: PRESETS[0].acc, acc2: PRESETS[0].acc2, bg: null }

const KEY = 'portfolio-theme-v1'
const HEX = /^#[0-9a-f]{6}$/i

export function loadTheme(): ThemeState {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null')
    if (!raw) return DEFAULT_THEME
    const mode: Mode = ['light', 'dark', 'auto'].includes(raw.mode) ? raw.mode : 'light'
    return {
      mode,
      preset: typeof raw.preset === 'string' ? raw.preset : 'custom',
      acc: HEX.test(raw.acc) ? raw.acc : DEFAULT_THEME.acc,
      acc2: HEX.test(raw.acc2) ? raw.acc2 : DEFAULT_THEME.acc2,
      bg: HEX.test(raw.bg) ? raw.bg : null,
    }
  } catch {
    return DEFAULT_THEME
  }
}

export function saveTheme(t: ThemeState) {
  try {
    localStorage.setItem(KEY, JSON.stringify(t))
  } catch {
    /* storage unavailable: theme just won't persist */
  }
}

export function resolveMode(mode: Mode): 'light' | 'dark' {
  if (mode !== 'auto') return mode
  return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
const toHex = (c: number[]) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')
const mix = (hex: string, withHex: string, amount: number) => {
  const a = rgb(hex), b = rgb(withHex)
  return toHex(a.map((v, i) => v + (b[i] - v) * amount))
}
const luminance = (hex: string) => {
  const [r, g, b] = rgb(hex).map((v) => {
    const s = v / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** Writes the theme to <html>: a data-theme attribute plus inline CSS variable overrides. */
export function applyTheme(t: ThemeState) {
  const root = document.documentElement
  const mode = resolveMode(t.mode)
  const preset = PRESETS.find((p) => p.id === t.preset)
  root.dataset.theme = mode

  const bg = t.bg ?? preset?.bg[mode] ?? null
  const onAcc = luminance(t.acc) > 0.4 ? '#111114' : '#ffffff'
  const blobs: [string, string, string] =
    t.preset === 'indigo' && preset?.blobs && mode === 'light'
      ? preset.blobs
      : mode === 'light'
        ? [mix(t.acc, '#ffffff', 0.55), mix(t.acc2, '#ffffff', 0.5), mix(t.acc2, t.acc, 0.5)]
        : [t.acc, t.acc2, mix(t.acc, t.acc2, 0.5)]

  const set = (name: string, value: string | null) =>
    value === null ? root.style.removeProperty(name) : root.style.setProperty(name, value)
  set('--acc', t.acc)
  set('--acc2', t.acc2)
  set('--acc-rgb', rgb(t.acc).join(','))
  set('--acc2-rgb', rgb(t.acc2).join(','))
  set('--on-acc', onAcc)
  set('--on-acc-rgb', rgb(onAcc).join(','))
  set('--blob1', blobs[0])
  set('--blob2', blobs[1])
  set('--blob3', blobs[2])
  set('--bg', bg)

  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', bg ?? (mode === 'dark' ? '#0a0a0b' : '#f6f3ec'))
}
