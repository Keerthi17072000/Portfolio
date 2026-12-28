import { useState } from 'react'
import { useTheme } from '../hooks/useTheme'
import { PRESETS, resolveMode } from '../lib/theme'
import type { Mode } from '../lib/theme'

const MODES: [Mode, string][] = [['dark', 'Dark'], ['light', 'Light'], ['auto', 'Auto']]

export default function ThemePanel() {
  const [open, setOpen] = useState(false)
  const { theme, setMode, setPreset, setColor, reset } = useTheme()
  const bgValue = theme.bg ?? PRESETS.find((p) => p.id === theme.preset)?.bg[resolveMode(theme.mode)] ?? (resolveMode(theme.mode) === 'dark' ? '#0a0a0b' : '#f6f3ec')

  return (
    <div className="theme">
      {open && (
        <div className="theme__panel glass glass--liquid" role="dialog" aria-label="Customize theme">
          <div className="theme__head">
            <strong>Customize theme</strong>
            <button className="chat__x" onClick={() => setOpen(false)} aria-label="Close theme panel">×</button>
          </div>

          <div className="theme__row">
            <span className="mono">Mode</span>
            <div className="theme__seg" role="group" aria-label="Mode">
              {MODES.map(([m, label]) => (
                <button key={m} className={theme.mode === m ? 'is-on' : ''} aria-pressed={theme.mode === m} onClick={() => setMode(m)}>{label}</button>
              ))}
            </div>
          </div>

          <div className="theme__row">
            <span className="mono">Presets</span>
            <div className="theme__presets">
              {PRESETS.map((p) => (
                <button key={p.id} className={theme.preset === p.id ? 'is-on' : ''} aria-pressed={theme.preset === p.id} onClick={() => setPreset(p.id)}>
                  <i style={{ background: `linear-gradient(135deg,${p.acc} 50%,${p.acc2} 50%)` }} />
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <label className="theme__pick"><span>Accent</span><input type="color" value={theme.acc} onChange={(e) => setColor('acc', e.target.value)} /></label>
          <label className="theme__pick"><span>Accent 2</span><input type="color" value={theme.acc2} onChange={(e) => setColor('acc2', e.target.value)} /></label>
          <label className="theme__pick"><span>Background</span><input type="color" value={bgValue} onChange={(e) => setColor('bg', e.target.value)} /></label>

          <button className="theme__reset" onClick={reset}>Reset to default</button>
        </div>
      )}
      <button className="theme__fab glass glass--liquid" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label="Customize theme">🎨</button>
    </div>
  )
}
