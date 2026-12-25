import { useEffect, useRef } from 'react'
import { bindJourneyInput } from './input'
import { renderer } from './renderer'
const clamp = (v) => Math.min(1, Math.max(0, v))
const fadeIn = 0.625
const fadeOut = 0.5
const ranges = [
  [0, 3.85],
  [4.85, 9.5],
  [10.35, 15.4],
  [16, 19.85],
  [24.66, 28],
]

// The reading interval affects autoplay only. Scrubbing stays direct.
function playbackRate(time) {
  const [start, end] = ranges[3]
  const edge = Math.min(time - (start + fadeIn), end - fadeOut - time)
  const p = clamp(edge / 0.4)
  // With the two 0.4s ramps, this stretches 2.725 timeline seconds to 5s.
  return 1 - 0.5023 * p * p * (3 - 2 * p)
}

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
    const clip = el.querySelector('.sfa-dune-intro')
    let followClip = true
    let lastClipTime = 0
    const symbol = el.querySelector('.sfa-symbol')
    const titles = el.querySelectorAll('.sfa-chapter'),
      bar = el.querySelector('.sfa-track i'),
      cta = el.querySelector('.sfa-end'),
      tagline = cta.querySelector('.sfa-tagline'),
      actions = cta.querySelector('.sfa-actions'),
      skip = el.querySelector('.sfa-skip')
    let raf = 0,
      last = 0,
      visible = true,
      halt = paused,
      dead = false,
      wait = 0,
      time = clip.currentTime,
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
    function reveal(node, opacity, rise) {
      if (node.style.opacity === String(opacity)) return
      node.style.opacity = opacity
      node.style.transform = 'translateY(' + (1 - opacity) * rise + 'px)'
      node.setAttribute('aria-hidden', String(!opacity))
    }
    function show() {
      if (model.loading) lastClipTime = time
      const parallax = clamp((time - lastClipTime) / 0.6)
      model.draw(time, x * parallax, y * parallax)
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
        const entering = i === 0 ? 1 : (time - start) / fadeIn
        const opacity = clamp(Math.min(entering, (end - time) / fadeOut))
        reveal(e, opacity, 10)
      })
      // Scrub the subtitle and buttons on the same clock as the logo and name.
      if (time >= 25.32 || tagline.style.opacity !== '0') {
        const p = clamp((time - 25.32) / 0.62)
        reveal(tagline, p * p * (3 - 2 * p), 8)
        reveal(actions, clamp((time - 25.58) / 0.4), 5)
      }
      cta.inert = time < 26
      skip.hidden = time >= 24.66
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
      // The silent intro uses the same 30 fps camera path as the worker. Follow the
      // decoded clip instead of the network clock, including when playback stalls.
      let autoplay = 0
      if (!halt && now >= wait && boost >= 0) {
        if (model.loading && followClip) {
          const mediaTime = clip.ended ? clip.duration - 1 / 30 : clip.currentTime
          autoplay = Math.max(0, mediaTime - time)
        } else autoplay = dt * playbackRate(time)
      }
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
        screen.style.removeProperty('--sfa-opening-state')
        if (followClip && clip.paused && !clip.ended && (model.loading || model.lightweight)) {
          clip.play().catch(() => {}) // Blocked autoplay keeps the animated poster.
        }
        if (!raf) {
          last = 0
          raf = requestAnimationFrame(frame)
        }
      } else {
        screen.style.setProperty('--sfa-opening-state', 'paused')
        clip.pause()
        cancelAnimationFrame(raf)
        raf = 0
        boost = 0
      }
    }
    function seek(pixels) {
      followClip = false
      clip.pause()
      if (time >= 26 && pixels < 0) {
        tagline.getAnimations().forEach((animation) => animation.cancel())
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
    function jump(value, skipIntro = false) {
      followClip = false
      clip.pause()
      tagline.getAnimations().forEach((animation) => animation.cancel())
      time = value
      boost = 0
      last = 0
      wait = 0
      input.lock(value < 26)
      setMode(value === 26 ? 'end' : 'active')
      show()
      if (skipIntro && !motion.matches) {
        tagline.animate(
          [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'translateY(0)' }],
          { delay: 180, duration: 620, easing: 'ease-in-out', fill: 'backwards' },
        )
      }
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
      screen.style.removeProperty('--sfa-opening-state')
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
  return (value, skipIntro) => control.current?.jump(value, skipIntro)
}
