import { useCallback, useEffect, useState } from 'react'
import { DEFAULT_THEME, PRESETS, applyTheme, loadTheme, saveTheme } from '../lib/theme'
import type { Mode, ThemeState } from '../lib/theme'

export function useTheme() {
  const [theme, setTheme] = useState<ThemeState>(loadTheme)

  useEffect(() => {
    applyTheme(theme)
    saveTheme(theme)
    if (theme.mode !== 'auto') return
    const mq = matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => applyTheme(theme)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [theme])

  const setMode = useCallback((mode: Mode) => setTheme((t) => ({ ...t, mode })), [])
  const setPreset = useCallback((id: string) => {
    const p = PRESETS.find((x) => x.id === id)
    if (p) setTheme((t) => ({ ...t, preset: id, acc: p.acc, acc2: p.acc2, bg: null }))
  }, [])
  const setColor = useCallback(
    (key: 'acc' | 'acc2' | 'bg', value: string) => setTheme((t) => ({ ...t, preset: 'custom', [key]: value })),
    [],
  )
  const reset = useCallback(() => setTheme(DEFAULT_THEME), [])

  return { theme, setMode, setPreset, setColor, reset }
}
