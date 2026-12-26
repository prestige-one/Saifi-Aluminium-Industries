import { useEffect, useState } from 'react'

export default function BackToTop({ target }) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const hero = document.getElementById(target)
    if (!hero) return
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.intersectionRatio < 0.1), {
      threshold: 0.1,
    })
    observer.observe(hero)
    return () => observer.disconnect()
  }, [target])

  return (
    <a
      className="sfa-primary sfa-back-top"
      href={'#' + target}
      aria-label="Back to top"
      data-visible={visible}
    >
      Top
    </a>
  )
}
