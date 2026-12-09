// Instanced card: a slight paper bend, its cell in the atlas, its on-screen motion and hover heat.
attribute vec2 aCell;
attribute vec3 aMotion; // xy: direction of travel in card space, z: amount
attribute float aHot;
uniform float uBend;
varying vec2 vUv, vCell;
varying vec3 vMotion;
varying float vHot, vDepth;
void main() {
  vUv = uv; vCell = aCell; vMotion = aMotion; vHot = aHot;
  vec3 p = position;
  p.z -= uBend * p.x * p.x; // cards curl a little, like printed stock
  vec4 mv = viewMatrix * modelMatrix * instanceMatrix * vec4(p, 1.);
  vDepth = -mv.z;
  gl_Position = projectionMatrix * mv;
}
