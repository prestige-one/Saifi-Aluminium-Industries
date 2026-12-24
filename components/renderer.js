// At most one frame in flight. Slow GPUs drop intermediate poses instead of
// accumulating work. The HTML timeline and all controls remain independent.
export function renderer(host) {
  const root = host.closest('#home')
  const sky = root.querySelector('.sfa-sky')
  const night = root.querySelector('.sfa-night')
  let worker,
    canvas,
    timeout,
    size,
    pose = { t: 0, x: 0, y: 0 }
  let busy = false,
    pending = false,
    ready = false,
    reduce = false,
    closed = false
  let sent = 0,
    takeoff = null,
    lag = 0,
    level = 0
  function measure() {
    size = {
      w: Math.max(1, host.clientWidth),
      h: Math.max(1, host.clientHeight),
      ratio: window.devicePixelRatio || 1,
    }
  }
  function stop() {
    clearTimeout(timeout)
    if (worker) worker.terminate()
    worker = null
    canvas?.remove()
  }
  function lightweight() {
    if (closed) return
    stop()
    host.dataset.engine = 'light'
    backdrop()
  }
  function backdrop() {
    const { t } = pose
    const fade = Math.min(1, Math.max(0, (t - 11.5) / 5))
    night.style.opacity = fade * fade * (3 - 2 * fade)
    if (host.dataset.engine === 'light')
      sky.style.transform = 'scale(' + (1 + 0.008 * Math.min(17, t)) + ')'
  }
  // Start on the exact poster frame, even if loading took several seconds.
  // Ease into flight after the crossfade and recover the timeline before nightfall.
  function alignOpening(message) {
    if (takeoff === null && pose.t >= 7) return
    const elapsed = pose.t - (takeoff ?? pose.t) - 0.18
    if (elapsed >= 5) {
      takeoff = null
      return
    }
    const ramp = Math.min(1, Math.max(0, elapsed / 0.4))
    const travel = ramp < 1 ? 0.2 * ramp * ramp : elapsed - 0.2
    const p = Math.max(0, elapsed / 5)
    message.t = travel + (pose.t - travel) * p * p * (3 - 2 * p)
    message.x *= ramp
    message.y *= ramp
  }
  function send(first = false) {
    busy = true
    pending = false
    sent = performance.now()
    const message = { ...pose, size, reduce }
    if (!ready || takeoff !== null) alignOpening(message)
    size = undefined
    reduce = false
    if (first) {
      message.canvas = canvas.transferControlToOffscreen()
      message.low = innerWidth < 850 || navigator.hardwareConcurrency <= 4
      worker.postMessage(message, [message.canvas])
    } else worker.postMessage(message)
  }
  function received({ data }) {
    if (closed || !worker) return
    if (data === 'ready') return send()
    if (data !== 'drawn') return lightweight()
    const cost = performance.now() - sent
    if (!ready) {
      ready = true
      if (pose.t < 7) takeoff = pose.t
      clearTimeout(timeout)
      host.dataset.engine = 'webgl'
    } else if (!document.hidden) {
      lag = cost > 43 ? lag + 1 : Math.max(0, lag - 1)
      if (lag >= 8) {
        if (level >= 3) return lightweight()
        level++
        lag = 0
        reduce = true
      }
    }
    busy = false
    if (pending) send()
  }
  function start() {
    if (closed || worker || host.dataset.engine || document.hidden) return
    if (
      !window.Worker ||
      !window.OffscreenCanvas ||
      !HTMLCanvasElement.prototype.transferControlToOffscreen ||
      navigator.connection?.saveData
    )
      return lightweight()
    try {
      canvas = document.createElement('canvas')
      host.append(canvas)
      measure()
      worker = new Worker(new URL('./flight.worker.js', import.meta.url), { type: 'module' })
      worker.onmessage = received
      worker.onerror = lightweight
      worker.onmessageerror = lightweight
      timeout = setTimeout(lightweight, 6500)
      send(true)
    } catch {
      lightweight()
    }
  }
  return {
    draw(t, x, y) {
      pose = { t, x, y }
      if (!ready || !worker) backdrop()
      if (!worker) {
        if (t < 26) start()
        return
      }
      if (!busy) send()
      else if (ready && performance.now() - sent > 1250) lightweight()
      else pending = true
    },
    resize: measure,
    dispose() {
      closed = true
      stop()
      delete host.dataset.engine
      sky.style.transform = ''
      night.style.opacity = ''
    },
  }
}
