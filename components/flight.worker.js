import { flight } from './flight'

let scene
async function texture(url) {
  const res = await fetch(url)
  if (!res.ok) throw Error('Texture unavailable')
  return createImageBitmap(await res.blob(), {
    imageOrientation: 'flipY',
    premultiplyAlpha: 'none',
    colorSpaceConversion: 'none',
  })
}
self.onmessage = async ({ data }) => {
  try {
    if (data.canvas) {
      const { canvas, low } = data
      canvas.addEventListener('webglcontextlost', () => self.postMessage('lost'))
      if (
        !canvas.getContext('webgl2', { alpha: false, antialias: !low, powerPreference: 'low-power' })
      ) {
        self.postMessage('lost')
        return
      }
      const [sky, stars, surface] = await Promise.all(
        ['/sky.webp', '/night.webp', '/sand.webp'].map(texture),
      )
      scene = flight(canvas, { sky, stars, surface }, low)
      scene.resize(data.size)
      // Compile shaders behind the moving clip before asking for its latest pose.
      scene.draw(data.t, data.x, data.y)
      self.postMessage('ready')
      return
    }
    if (data.size) scene.resize(data.size)
    if (data.reduce) scene.reduce()
    scene.draw(data.t, data.x, data.y)
    self.postMessage('drawn')
  } catch {
    self.postMessage('lost')
  }
}
