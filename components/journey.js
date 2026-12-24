import { useEffect, useRef } from 'react'
import { bindJourneyInput } from './input'
import { renderer } from './renderer'
const clamp = (v) => Math.min(1, Math.max(0, v))
const ranges = [
  [0, 3.85],
  [4.85, 9.5],
  [10.35, 15.4],
  [16, 19.85],
  [25.19, 28],
]
export function useJourney(root, canvas, paused, setMode) {
  const control = useRef()
  useEffect(() => {
    const el = root.current,
      c = canvas.current
    // Preserve bookmarks made before the public section names were shortened.
    if (location.hash.startsWith('#sfa-')) {
      const target = document.getElementById(location.hash.slice(5))
      if (target?.matches('section, footer')) {
        history.replaceState(history.state, '', '#' + target.id)
        target.scrollIntoView({ behavior: 'instant' })
      }
    }
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    if (motion.matches) return
    const model = renderer(c)
    const symbol = el.querySelector('.sfa-symbol')
    const titles = el.querySelectorAll('.sfa-chapter'),
      bar = el.querySelector('.sfa-track i'),
      cta = el.querySelector('.sfa-end'),
      skip = el.querySelector('.sfa-skip')
    let raf = 0,
      last = 0,
      visible = true,
      halt = paused,
      dead = false,
      wait = 0,
      time = 0,
      x = 0,
      y = 0,
      tx = 0,
      ty = 0,
      boost = 0,
      velocity = 0
    const screen = el.firstElementChild
    const input = bindJourneyInput(
      el,
      seek,
      () => jump(26),
      () => time >= 26,
    )
    function show() {
      model.draw(time, x, y)
      const r = clamp((time - 23.66) / 1.69)
      const settle = r * r * r * (r * (6 * r - 15) + 10)
      if (time >= 23.22 || symbol.style.opacity !== '0') {
        symbol.style.opacity = clamp((time - 23.22) / 0.5)
        symbol.style.transform =
          'translate(-50%,-50%) translateY(' +
          (1 - settle) * 6.7 +
          'dvh) scale(' +
          (1 + 0.57 * (1 - settle)) +
          ')'
        symbol.style.clipPath =
          time >= 23.96 ? 'none' : 'circle(' + clamp((time - 23.22) / 0.74) * 75 + '%)'
      }
      bar.style.transform = 'scaleX(' + time / 26 + ')'
      titles.forEach((e, i) => {
        const [start, end] = ranges[i]
        const opacity =
          i === 0 ? clamp((end - time) * 2) : clamp(Math.min((time - start) * 1.6, (end - time) * 2))
        if (e.style.opacity === String(opacity)) return
        e.style.opacity = opacity
        e.style.transform = 'translateY(' + (1 - opacity) * 10 + 'px)'
        e.setAttribute('aria-hidden', String(!opacity))
      })
      cta.inert = time < 26
      skip.hidden = time >= 25.18
    }
    function resize() {
      model.resize()
      show()
    }
    function frame(now) {
      raf = 0
      const elapsed = last ? now - last : 16
      if (last && elapsed < 15) {
        raf = requestAnimationFrame(frame)
        return
      }
      const dt = Math.min(0.09, elapsed / 1000)
      last = now
      const delta = 1 - Math.exp(-dt * 4.2)
      x += (tx - x) * delta
      y += (ty - y) * delta
      velocity += (Math.min(8.7, Math.abs(boost) * 7.4) - velocity) * (1 - Math.exp(-dt * 12))
      const extra = Math.sign(boost) * Math.min(Math.abs(boost), dt * velocity)
      boost -= extra
      if (Math.abs(boost) < 0.006) {
        time += boost
        boost = 0
      }
      const autoplay = halt || now < wait || boost < 0 ? 0 : dt
      if (extra || autoplay) time = Math.max(0, Math.min(26, time + autoplay + extra))
      else {
        if (!halt && time < 26) raf = requestAnimationFrame(frame)
        return
      }
      show()
      if (time >= 25.99999) {
        time = 26
        cta.inert = false
        input.lock(false)
        setMode('end')
        boost = 0
        return
      }
      raf = requestAnimationFrame(frame)
    }
    function sync() {
      if (
        (!halt || boost) &&
        !dead &&
        visible &&
        !document.hidden &&
        !document.querySelector('dialog[open]') &&
        (time < 26 || boost < 0)
      ) {
        if (!raf) {
          last = 0
          raf = requestAnimationFrame(frame)
        }
      } else {
        cancelAnimationFrame(raf)
        raf = 0
        boost = 0
      }
    }
    function seek(pixels) {
      if (time >= 26 && pixels < 0) {
        time = 25.999
        setMode('active')
      }
      if (Math.sign(boost) !== Math.sign(pixels)) {
        boost = 0
        velocity = 0
      }
      const amount = pixels * 0.0135
      boost = Math.max(-time, Math.min(26 - time, boost + amount))
      if (boost < 0) wait = performance.now() + 1400
      else if (pixels > 0) wait = 0
      sync()
    }
    function jump(value) {
      time = value
      boost = 0
      last = 0
      wait = 0
      input.lock(value < 26)
      setMode(value === 26 ? 'end' : 'active')
      show()
      sync()
    }
    function move(e) {
      if (e.pointerType === 'mouse') {
        tx = (e.clientX / innerWidth) * 2 - 1
        ty = 1 - (e.clientY / innerHeight) * 2
      }
    }
    function reset() {
      tx = ty = 0
    }
    function onMotion() {
      if (motion.matches) jump(26)
    }
    const dialogs = new MutationObserver(sync)
    dialogs.observe(document.getElementById('sfa-root'), {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['open'],
    })
    motion.addEventListener('change', onMotion)
    const observer = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      sync()
    })
    observer.observe(el)
    control.current = {
      pause(value) {
        halt = value
        boost = 0
        sync()
      },
      jump,
    }
    setMode('active')
    if (window.scrollY > 1 || (location.hash && location.hash !== '#home')) jump(26)
    else {
      input.lock(true)
      resize()
      sync()
    }
    window.addEventListener('resize', resize)

    document.addEventListener('visibilitychange', sync)

    screen.addEventListener('pointermove', move)
    screen.addEventListener('pointerleave', reset)
    return () => {
      dead = true
      input.dispose()
      sync()
      control.current = null
      observer.disconnect()
      model.dispose()
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', sync)
      dialogs.disconnect()
      motion.removeEventListener('change', onMotion)
      screen.removeEventListener('pointermove', move)
      screen.removeEventListener('pointerleave', reset)
    }
  }, [])
  useEffect(() => {
    control.current?.pause(paused)
  }, [paused])
  return (value) => control.current?.jump(value)
}
