import { useEffect, useRef, useState } from 'react'

const duration = 4000
const preference = '(prefers-reduced-motion: reduce)'

export function useShowcaseRotation(count, blocked) {
  const container = useRef(null),
    progress = useRef(null)
  const [selection, select] = useState({ index: 0 })
  const [focused, setFocused] = useState(false)
  const [visible, setVisible] = useState(false)
  const running = visible && !blocked && !focused && count > 1

  useEffect(() => {
    const motion = matchMedia(preference)
    let inView = false
    function sync() {
      setVisible(inView && !document.hidden && !motion.matches)
    }
    const observer = new IntersectionObserver(
      (entries) => {
        inView = entries[entries.length - 1].intersectionRatio >= 0.2
        sync()
      },
      { threshold: 0.2 },
    )
    observer.observe(container.current)
    document.addEventListener('visibilitychange', sync)
    motion.addEventListener('change', sync)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', sync)
      motion.removeEventListener('change', sync)
    }
  }, [])

  // The progress line is the clock. A fresh selection restarts it, even on the current tab.
  useEffect(() => {
    if (!running) return
    const clock = progress.current.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], {
      duration,
      fill: 'forwards',
    })
    clock.onfinish = () => select({ index: (selection.index + 1) % count })
    return () => {
      clock.onfinish = null
      clock.cancel()
    }
  }, [running, selection, count])

  return {
    container,
    progress,
    active: selection.index,
    choose: (index) => select({ index }),
    setFocused,
    running,
  }
}
