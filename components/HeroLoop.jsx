'use client'

import { useEffect, useRef } from 'react'

export default function HeroLoop({ src }) {
  const ref = useRef(null)

  useEffect(() => {
    const video = ref.current
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const network = navigator.connection
    let visible = false

    function sync() {
      if (!visible || document.hidden || reduced.matches || network?.saveData) {
        video.pause()
        if (reduced.matches || network?.saveData) video.hidden = true
        return
      }
      if (!video.hasAttribute('src')) video.src = src
      video.muted = true
      // The matching still remains visible if autoplay is blocked.
      video
        .play()
        .then(() => {
          if (!video.paused) video.hidden = false
        })
        .catch(() => {
          video.hidden = true
        })
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    })
    observer.observe(video.parentElement)
    reduced.addEventListener('change', sync)
    network?.addEventListener('change', sync)
    document.addEventListener('visibilitychange', sync)
    return () => {
      observer.disconnect()
      reduced.removeEventListener('change', sync)
      network?.removeEventListener('change', sync)
      document.removeEventListener('visibilitychange', sync)
      video.pause()
    }
  }, [src])

  return (
    <video
      ref={ref}
      className="sfa-inner-shot"
      muted
      loop
      playsInline
      disablePictureInPicture
      hidden
      aria-hidden="true"
      preload="none"
      onError={(e) => {
        e.currentTarget.hidden = true
      }}
    />
  )
}
