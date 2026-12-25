import * as T from 'three'
import { course, altitude, smooth, dunes } from './desert'
import { ribbons, dust, mark } from './starlight'
export function flight(canvas, bitmaps, low) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: false,
    antialias: !low,
    powerPreference: 'low-power',
  })
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(62, 1, 0.23, 285)
  const uniforms = Object.fromEntries(
    ['time', 'aspect', 'distance', 'dpr', 'night', 'roll', 'pitch', 'yaw'].map((k) => [k, { value: 0 }]),
  )
  let scale = 1
  uniforms.framing = { value: new T.Vector2() }
  for (const [key, bitmap] of Object.entries(bitmaps)) {
    const texture = new T.Texture(bitmap)
    texture.needsUpdate = true
    uniforms[key] = { value: texture }
  }
  const tile = uniforms.surface.value
  tile.wrapS = tile.wrapT = T.MirroredRepeatWrapping
  tile.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy())
  const horizon = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms,
      depthTest: false,
      depthWrite: false,
      vertexShader: 'varying vec2 v;void main(){v=position.xy;gl_Position=vec4(v,0.,1.);}',
      fragmentShader: `
 uniform sampler2D sky,stars;
 uniform float roll,pitch,yaw,night,time,aspect;
 uniform vec2 framing;
 varying vec2 v;
 void main(){
 vec2 p=v*vec2(aspect,1.)/framing.y;
 p=mat2(cos(roll),sin(roll),-sin(roll),cos(roll))*p;
 vec2 uv=p*min(.444,.84/framing.x)*vec2(.563,1.)+vec2(.505+yaw+.035*(1.-smoothstep(.5,1.15,framing.x)),.239+pitch);
 vec3 day=texture2D(sky,clamp(uv,.001,.999)).rgb;
 day=mix(day,vec3(.98,.61,.26),.09*exp(-abs(uv.y-.32)*14.));
 vec2 q=p*min(.423,.80/aspect)*vec2(.563,1.)+vec2(.5+.027*sin(.21*time)+.152*(1.-smoothstep(.45,1.11,aspect)),.468+.061*sin(.35*time));
 vec3 blue=texture2D(stars,clamp(q,.002,.998)).rgb;
 vec3 col=mix(day,blue,night);
 col*=1.-.36*smoothstep(21.8,24.7,time);
 gl_FragColor=vec4(col,1.);
 }`,
    }),
  )
  horizon.frustumCulled = false
  const sand = dunes(uniforms),
    lights = ribbons(uniforms),
    embers = dust(uniforms),
    seal = mark(uniforms)
  scene.add(horizon, sand, lights, embers, seal)
  let size, posterAspect
  function resize({ w, h, ratio }) {
    size = { w, h, ratio }
    const d = Math.min(ratio, 1.5, Math.sqrt((low ? 520000 : 1390000) / (w * h))) * scale
    renderer.setSize(Math.round(w * d), Math.round(h * d), false)
    uniforms.dpr.value = d
    cam.aspect = uniforms.aspect.value = w / h
    // Match the source and object-fit: cover crop of the opening picture.
    const portrait = cam.aspect <= 21 / 25
    posterAspect = portrait ? 760 / 1540 : 1560 / 890
    cam.fov = portrait ? 78 : 62
    cam.updateProjectionMatrix()
  }
  function draw(t, x = 0, y = 0) {
    const s = t * 15
    const ease = (v, a, b) => {
      const r = Math.min(1, Math.max(0, (v - a) / (b - a)))
      return r * r * r * (r * (6 * r - 15) + 10)
    }
    const filtered = (fn, d) =>
      (fn(d - 18) + 4 * fn(d - 9) + 6 * fn(d) + 4 * fn(d + 9) + fn(d + 18)) / 16
    // Keep the clip's exact crop until its last frame, even on ultrawide screens.
    const opening = 1 - smooth(t, 3, 6.5)
    const framing = cam.aspect + (posterAspect - cam.aspect) * opening
    const zoom = 1 + Math.max(0, cam.aspect / posterAspect - 1) * opening
    if (cam.zoom !== zoom) {
      cam.zoom = zoom
      cam.updateProjectionMatrix()
    }
    uniforms.framing.value.set(framing, zoom)
    const mobile = Math.min(1, framing * 1.32)
    const height = (d) =>
      altitude(d) + 8.2 * ease(d, 57, 140) * (1 - ease(d, 143, 224)) + 64 * ease(d, 202, 350)
    const rise = smooth(t, 11.5, 16.5)
    const px = filtered(course, s - 3) + x * 0.46,
      py = filtered(height, s) + 6.1 + 0.23 * y
    const aimX = filtered(course, s + 21) * 0.53 + px * 0.47 + x * 0.48
    const aimY = filtered(height, s + 13) + 3.78 + 0.29 * y
    const roll = 0.036 * Math.sin(s * 0.038 - 0.86) * mobile + 0.008 * x
    cam.position.set(px, py, -s)
    cam.lookAt(aimX, aimY, -s - 21)
    cam.rotateZ(roll)
    uniforms.roll.value = roll
    uniforms.pitch.value = (aimY - py) * 0.005
    uniforms.yaw.value = (aimX - px) * 0.0036
    uniforms.time.value = t
    uniforms.distance.value = s
    uniforms.night.value = rise
    sand.visible = t < 20.6
    lights.visible = t < 23.66
    embers.visible = t < 23.6
    seal.visible = t > 22 && t < 25.5
    renderer.render(scene, cam)
  }
  return {
    draw,
    resize,
    reduce() {
      if (scale > 0.5) {
        scale *= 0.81
        resize(size)
      }
    },
    dispose() {
      for (const bitmap of Object.values(bitmaps)) bitmap.close()
      for (const mesh of scene.children) {
        mesh.geometry.dispose()
        mesh.material.dispose()
        mesh.dispose?.()
      }
      for (const key of ['sky', 'stars', 'surface']) uniforms[key].value.dispose()
      renderer.dispose()
    },
  }
}
