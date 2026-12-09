// Samples the card's cell in the atlas. Fast cards smear along their direction of travel and split
// into red and blue at the edges; cards far from the focus distance soften. Corners are rounded.
uniform sampler2D uAtlas;
uniform vec2 uGrid;
uniform float uFocus, uPad;
varying vec2 vUv, vCell;
varying vec3 vMotion;
varying float vHot, vDepth;
vec3 tap(vec2 uv, float lod) {
  uv = clamp(uv, uPad, 1. - uPad);
  return textureLod(uAtlas, (vCell + uv) / uGrid, lod).rgb;
}
void main() {
  vec2 q = abs(vUv - .5) * vec2(1., 1.33);
  vec2 d = max(q - vec2(.5 - .035, .665 - .035), 0.);
  float corner = length(d) - .035;
  float a = 1. - smoothstep(-.004, .004, corner);
  float amt = clamp(vMotion.z, 0., 1.);
  vec2 dir = vMotion.xy * amt * .09;
  float lod = clamp(abs(vDepth - uFocus) * .45 - .6, 0., 3.) + amt * 1.5;
  vec3 col = vec3(0.);
  vec2 uv = gl_FrontFacing ? vUv : vec2(1. - vUv.x, vUv.y); // the back reads the right way round too
  for (int i = -3; i <= 3; i++) col += tap(uv + dir * float(i) / 3., lod);
  col /= 7.;
  vec2 split = dir * .35 + vec2(.004, 0.) * amt;
  col.r = mix(col.r, tap(uv + split, lod).r, amt);
  col.b = mix(col.b, tap(uv - split, lod).b, amt);
  col = mix(col, col * .92 + vec3(1., .42, .24) * .08, vHot);
  if (!gl_FrontFacing) col *= .93; // printed on both sides; the reverse sits a touch in shadow
  gl_FragColor = vec4(col, a);
}
