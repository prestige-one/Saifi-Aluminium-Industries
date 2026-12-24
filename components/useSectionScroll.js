import { useEffect } from 'react'
import { gsap } from 'gsap'

const desktop =
  '(min-width: 1100px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)'

// Measure only on a new gesture. Intermediate stops keep tall sections readable.
function nextStop(sections, from, direction) {
  const height = window.innerHeight
  const limit = Math.max(0, document.documentElement.scrollHeight - height)
  const stops = [0]
  for (const section of sections) {
    const rect = section.getBoundingClientRect()
    const top = Math.min(limit, Math.round(from + rect.top))
    if (top > stops.at(-1) + 2) stops.push(top)
    const extra = Math.round(rect.height - height)
    if (extra > 2) {
      const steps = Math.ceil(extra / (height * 0.82))
      for (let i = 1; i <= steps; i++) stops.push(Math.min(limit, top + Math.round((extra * i) / steps)))
    }
  }
  if (direction < 0) stops.reverse()
  return stops.find((y) => (y - from) * direction > 2)
}

export function useSectionScroll() {
  useEffect(() => {
    const media = matchMedia(desktop)
    const root = document.documentElement
    const sections = document.querySelectorAll('#sfa-root > main > section, #contact')
    let tween = null,
      last = 0,
      previousDelta = 0,
      sign = 0,
      amount = 0,
      handled = false
    function stop() {
      tween?.kill()
      tween = null
      sign = 0
      previousDelta = 0
      handled = false
      amount = 0
    }
    function wheel(e) {
      if (e.defaultPrevented || root.classList.contains('sfa-pinned')) {
        if (tween) stop()
        return
      }
      if (
        !e.cancelable ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        e.shiftKey ||
        Math.abs(e.deltaX) >= Math.abs(e.deltaY) ||
        e.target.closest?.('input,textarea,select,[contenteditable],dialog') ||
        document.querySelector('dialog[open]')
      )
        return

      const now = performance.now(),
        dir = Math.sign(e.deltaY)
      // A delayed, diminishing trackpad tail can arrive just after the tween ends.
      const delta = Math.abs(e.deltaY)
      const tail = handled && now - last < 350 && delta < previousDelta && delta < 50
      if (dir !== sign || (now - last > 150 && !tail)) {
        if (dir !== sign) stop()
        amount = 0
        handled = !!tween
      }
      last = now
      previousDelta = delta
      sign = dir
      if (handled) {
        e.preventDefault()
        return
      }
      const from = window.scrollY
      if ((dir < 0 && from <= 1) || (dir > 0 && from + innerHeight >= root.scrollHeight - 1)) return
      e.preventDefault()
      amount += Math.abs(e.deltaY) * (e.deltaMode === 1 ? 18 : e.deltaMode === 2 ? innerHeight : 1)
      if (amount < 10) return
      const to = nextStop(sections, from, dir)
      if (to === undefined) return
      handled = true
      const position = { y: from }
      let applied = from
      tween = gsap.to(position, {
        y: to,
        duration: 0.85,
        ease: 'power2.inOut',
        onUpdate() {
          if (Math.abs(window.scrollY - applied) > 3) {
            stop()
            return
          }
          applied = position.y
          window.scrollTo({ top: applied, behavior: 'instant' })
        },
        onComplete() {
          tween = null
        },
      })
    }
    const events = ['pointerdown', 'keydown', 'touchstart', 'resize', 'pagehide', 'hashchange']
    function unbind() {
      stop()
      window.removeEventListener('wheel', wheel)
      events.forEach((type) => window.removeEventListener(type, stop, true))
      document.removeEventListener('visibilitychange', stop)
    }
    function sync() {
      unbind()
      if (!media.matches) return
      window.addEventListener('wheel', wheel, { passive: false })
      events.forEach((type) => window.addEventListener(type, stop, { capture: true, passive: true }))
      document.addEventListener('visibilitychange', stop)
    }
    sync()
    media.addEventListener('change', sync)
    return () => {
      unbind()
      media.removeEventListener('change', sync)
    }
  }, [])
}
