import { Component } from 'react'
import { Canvas } from '@react-three/fiber'
import * as THREE from 'three'
import Scene from './Scene'
import { story } from '../lib/story'

// Card art and the background are written as final screen colours, so colour management stays off.
THREE.ColorManagement.enabled = false

class Boundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch(err) { console.error('[3D]', err); this.props.onFail() }
  render() { return this.state.failed ? null : this.props.children }
}

export default function Experience({ onFail }) {
  const small = matchMedia('(max-width: 700px)').matches
  const low = small || (navigator.deviceMemory || 8) <= 4
  const tags = (story.tagEls = { hover: null })
  return (
    <>
      <Boundary onFail={onFail}>
        <Canvas
          className="stage"
          style={{ position: 'fixed', inset: 0, zIndex: -2, height: '100lvh' }}
          linear
          flat
          dpr={[1, small ? 1.5 : 1.75]}
          gl={{ antialias: true, powerPreference: 'high-performance' }}
          camera={{ fov: 35, near: 0.1, far: 120, position: [0, 0, 16] }}
          frameloop={story.reduced ? 'demand' : 'always'}
          onCreated={({ gl }) => gl.domElement.addEventListener('webglcontextlost', (e) => { e.preventDefault(); onFail() })}
          aria-hidden="true"
        >
          <Scene low={low} />
        </Canvas>
      </Boundary>
      <div className="tags" aria-hidden="true"><span className="tag cursor-tag" ref={(el) => (tags.hover = el)} /></div>
    </>
  )
}
