import { useLayoutEffect } from 'react'

export function useSectionFade(pathname) {
  useLayoutEffect(() => {
    if (!window.IntersectionObserver || matchMedia('(prefers-reduced-motion: reduce)').matches) return

    // Observe each content wrapper once, leaving the section backgrounds in place.
    const blocks = document.querySelectorAll(
      '#sfa-root main > section > .sfa-wrap, #contact .sfa-wrap',
    )
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting, intersectionRatio } of entries) {
          if (!isIntersecting || intersectionRatio < 0.04) continue
          if (target.matches(':focus-within')) target.removeAttribute('data-sfa-reveal')
          else target.dataset.sfaReveal = 'entered'
          observer.unobserve(target)
        }
      },
      { threshold: 0.04 },
    )
    for (const block of blocks) {
      block.dataset.sfaReveal = 'pending'
      observer.observe(block)
    }
    return () => {
      observer.disconnect()
      for (const block of blocks) block.removeAttribute('data-sfa-reveal')
    }
  }, [pathname])
}
