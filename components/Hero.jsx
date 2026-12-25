import images from './images'
import content from './content.json'
import React, { useRef, useState } from 'react'
import { useJourney } from './journey'
import OpeningTrails from './OpeningTrails'
import { Header } from './SiteFrame'
export default function Hero({ enquire }) {
  const root = useRef(null),
    canvas = useRef(null)
  const [paused, pause] = useState(false)
  const [mode, setMode] = useState('static')
  const jump = useJourney(root, canvas, paused, setMode)
  return (
    <section ref={root} id="home" aria-label="The Journey of Aluminium" data-mode={mode}>
      <div className="sfa-screen">
        <div className="sfa-opening" aria-hidden="true">
          <div className="sfa-poster">
            <picture>
              <source media="(max-aspect-ratio: 21/25)" srcSet="/flight-portrait.webp" />
              <img className="sfa-sky" fetchPriority="high" src="/flight.webp" alt="" />
            </picture>
            <OpeningTrails />
            <video className="sfa-dune-intro" autoPlay muted playsInline disablePictureInPicture>
              <source
                media="(prefers-reduced-motion: no-preference) and (max-aspect-ratio: 21/25)"
                src="/flight-portrait.mp4"
                type="video/mp4"
              />
              <source
                media="(prefers-reduced-motion: no-preference)"
                src="/flight.mp4"
                type="video/mp4"
              />
            </video>
          </div>
          <div className="sfa-night" />
          <div ref={canvas} className="sfa-film" />
        </div>
        <img className="sfa-symbol" src={images.symbol} alt="Saifi" />
        <div className="sfa-wrap sfa-layout">
          <Header />
          <div className="sfa-stage">
            {content.hero.slice(0, 4).map((s, i) => (
              <div key={s} className="sfa-chapter">
                {i === 0 && <div className="sfa-kicker">{content.name}</div>}
                {i === 0 ? <h1>{s}</h1> : i === 3 ? <p>{s}</p> : <h2>{s}</h2>}
              </div>
            ))}
          </div>
          <div className="sfa-end sfa-chapter">
            <h2>{content.name}</h2>
            <p className="sfa-tagline">{content.hero[4]}</p>
            <div className="sfa-actions">
              <a className="sfa-primary" href={content.products.href}>
                Explore Our Solutions
              </a>
              <button className="sfa-outline" onClick={enquire}>
                Get in Touch
              </button>
            </div>
          </div>
          <div className="sfa-controls">
            <button className="sfa-skip" onClick={() => jump(26, true)}>
              Skip intro
            </button>
            {mode === 'active' ? (
              <div className="sfa-scroll">
                <span />
                Scroll to control flight
              </div>
            ) : (
              <a className="sfa-scroll" href="#about">
                <span />
                Scroll to explore
              </a>
            )}
            <div className="sfa-track">
              <i />
            </div>
            <button
              onClick={() => {
                if (mode === 'end') {
                  pause(false)
                  jump(0)
                } else pause(!paused)
              }}
              className="sfa-pause"
            >
              <i aria-hidden="true" className={paused || mode === 'end' ? 'sfa-play' : 'sfa-stop'} />
              {mode === 'end' ? 'Replay' : paused ? 'Resume flight' : 'Pause flight'}
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
