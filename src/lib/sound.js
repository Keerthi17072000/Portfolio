// Opt-in sound, synthesised so there are no audio files: a soft pad and a tick on hover.
let audio = null

export function toggleSound() {
  try {
    if (!audio) {
      const ac = new AudioContext()
      const gain = ac.createGain()
      const lp = ac.createBiquadFilter()
      lp.type = 'lowpass'; lp.frequency.value = 900; gain.gain.value = 0
      lp.connect(gain).connect(ac.destination)
      for (const f of [110, 164.8, 220.6]) {
        const o = ac.createOscillator(); const g = ac.createGain()
        o.frequency.value = f; g.gain.value = 0.12
        o.connect(g).connect(lp); o.start()
      }
      audio = { ac, gain, on: false }
    }
    audio.on = !audio.on
    audio.ac.resume()
    audio.gain.gain.setTargetAtTime(audio.on ? 0.09 : 0, audio.ac.currentTime, 0.6)
    return audio.on
  } catch {
    return false
  }
}

export function tick() {
  if (!audio?.on) return
  const { ac } = audio
  const o = ac.createOscillator(); const g = ac.createGain()
  o.type = 'triangle'; o.frequency.value = 1400
  g.gain.setValueAtTime(0.04, ac.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 0.08)
  o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + 0.09)
}
