'use client'
import images from './images'
import dynamic from 'next/dynamic'
import Placeholder from './Placeholder'
import Showcase from './Showcase'
import React, { useState } from 'react'
import Hero from './Hero'
import BackToTop from './BackToTop'
import Manufacturing from './Manufacturing'
import Sustainability from './Sustainability'
import Group from './Group'
import { useSectionFade } from './useSectionFade'
import { useSectionScroll } from './useSectionScroll'
import copy from './content.json'
const Dialog = dynamic(() => import('./Dialog'), { ssr: false })
const { links, about, products, industries, manufacturing, values, group } = copy
const ids = [
  'home',
  'about',
  'products',
  'industries',
  'manufacturing',
  'sustainability',
  'insights',
  'contact',
]
function Logo() {
  return (
    <a href="#home" className="sfa-logo" aria-label="Saifi Aluminium Industries home">
      <img src={images.logo} width="467" height="137" alt="Saifi Aluminum" />
    </a>
  )
}

function Nav({ items, close }) {
  return items.map((i) =>
    i === 6 ? (
      <Placeholder key={i}>{links[i]}</Placeholder>
    ) : (
      <a key={i} href={'#' + ids[i]} onClick={close}>
        {links[i]}
      </a>
    ),
  )
}

export default function Home() {
  const [enquiring, show] = useState(false)
  const contact = () => show(true)
  useSectionFade()
  useSectionScroll()
  return (
    <>
      <Hero Logo={Logo} Nav={Nav} enquire={contact} />
      <main>
        <section id="about" className="sfa-pad">
          <div className="sfa-wrap sfa-intro">
            <figure>
              <img
                src={images['extrusion-line']}
                srcSet={`${images['extrusion-line-small']} 800w, ${images['extrusion-line']} 1440w`}
                sizes="(max-width: 800px) 90vw, (max-width: 1100px) 700px, (max-width: 1600px) 45vw, 720px"
                loading="lazy"
                decoding="async"
                width="1440"
                height="1080"
                alt="Aluminium profiles on a roller conveyor inside an extrusion factory"
              />
            </figure>
            <div>
              <small>{links[1]}</small>
              <h2>{about.heading}</h2>
              {about.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
              <Placeholder className="sfa-link">{about.cta}</Placeholder>
            </div>
          </div>
        </section>
        <Group content={group} />
        <Showcase section={products} blocked={enquiring} />
        <Manufacturing content={manufacturing} />
        <Showcase industry section={industries} blocked={enquiring} />
        <Sustainability label={links[5]} content={values} />
      </main>
      <footer id="contact">
        <div
          className="sfa-final"
          style={{ '--studio': 'url(' + images.studio + ')' }}
          onPointerMove={(e) => {
            const el = e.currentTarget
            el.style.setProperty(
              '--spot',
              (100 * (e.clientX - el.getBoundingClientRect().left)) / el.clientWidth + '%',
            )
          }}
        >
          <div className="sfa-wrap">
            <small>{copy.contact.label}</small>
            <h2>{copy.contact.title}</h2>
            <button className="sfa-primary" onClick={contact}>
              Get in Touch
            </button>
          </div>
        </div>
        <div className="sfa-wrap sfa-foot">
          <Logo />
          <nav>
            <Nav items={[0, 1, 2, 3, 4, 5, 6]} />
          </nav>
        </div>
      </footer>
      <BackToTop />
      {enquiring && <Dialog close={() => show(false)} />}
    </>
  )
}
