import Link from 'next/link'
import Placeholder from './Placeholder'
import images, { photoAlt } from './images'
import { useEffect } from 'react'
import { useShowcaseRotation } from './useShowcaseRotation'
export default function Showcase({ section, industry = false, blocked }) {
  const { items, heading, label, intro, cta } = section
  const { container, progress, active, choose, setFocused, running } = useShowcaseRotation(
    items.length,
    blocked,
  )
  const [name, key, text] = items[active]
  useEffect(() => {
    if (!running || navigator.connection?.saveData) return
    const next = new Image()
    next.fetchPriority = 'low'
    next.src = images[items[(active + 1) % items.length][1]]
  }, [running, active, items])
  return (
    <section className="sfa-pad" id={industry ? 'industries' : 'products'}>
      <div ref={container} className="sfa-wrap sfa-showcase">
        <div className="sfa-selector">
          <small>{label}</small>
          <h2>{heading}</h2>
          {intro && <p>{intro}</p>}
          <div className="sfa-index">
            {items.map(([title], i) => (
              <button
                key={title}
                aria-pressed={active === i}
                onClick={() => choose(i)}
                onFocus={(e) => setFocused(e.currentTarget.matches(':focus-visible'))}
                onBlur={() => setFocused(false)}
              >
                {section.numbered !== false && <sup>0{i + 1}</sup>}
                {title}
                <i />
                {active === i && <span ref={progress} className="sfa-progress" aria-hidden="true" />}
              </button>
            ))}
          </div>
          {!cta ? null : section.href ? (
            <Link prefetch={false} className="sfa-link" href={section.href}>
              {cta}
            </Link>
          ) : (
            <Placeholder className="sfa-link">{cta}</Placeholder>
          )}
        </div>
        <figure className="sfa-visual">
          <img key={key} src={images[key]} loading="lazy" alt={photoAlt[key] ?? name} />
          {text && (
            <figcaption aria-live={running ? 'off' : 'polite'}>
              <p key={name}>{text}</p>
            </figcaption>
          )}
        </figure>
      </div>
    </section>
  )
}
