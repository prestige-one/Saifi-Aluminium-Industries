import { useEffect, useState } from 'react'

export default function BackToTop() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const hero = document.getElementById('home')
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.intersectionRatio < 0.1),
      { threshold: 0.1 },
    )
    observer.observe(hero)
    return () => observer.disconnect()
  }, [])

  return (
    <a
      className="sfa-primary sfa-back-top"
      href="#home"
      aria-label="Back to top"
      data-visible={visible}
    >
      Top
    </a>
  )
}
