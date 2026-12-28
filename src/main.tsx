import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './lib/gsap' // registers plugins once
import './styles/index.css'
import App from './App'
import { applyTheme, loadTheme } from './lib/theme'

applyTheme(loadTheme()) // before first paint, so a saved theme doesn't flash

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
