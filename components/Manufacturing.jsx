import Link from 'next/link'
import images from './images'
import React, { useEffect, useRef } from 'react'
import { gsap } from 'gsap'

// The wireframe and the finished profile share the same drawing coordinates.
function ProfileScan() {
  const scan = useRef(null)
  useEffect(() => {
    const el = scan.current
    const motion = gsap.matchMedia()
    motion.add('(prefers-reduced-motion: no-preference)', () => {
      // A single eased value keeps the wireframe cut and the light aligned.
      const state = { progress: 0 }
      const follow = gsap.quickTo(state, 'progress', {
        duration: 1.9,
        ease: 'power1.out',
        onUpdate() {
          const t = state.progress
          el.style.setProperty('--sfa-edge', 15 + 45 * t + '%')
          el.style.setProperty('--sfa-opacity', Math.min(1, (1 - t) * 10))
        },
      })
      let last = 0
      const section = el.closest('section')
      function sync() {
        // Exclude the wrapper's entrance transform from scroll measurements.
        const top = section.getBoundingClientRect().top + el.offsetTop
        const span = Math.min(innerHeight, el.offsetHeight)
        const next = gsap.utils.clamp(0, 1, ((innerHeight - top) / span - 0.08) / 0.9)
        if (next !== last) {
          last = next
          follow(next)
        }
      }
      sync()
      window.addEventListener('scroll', sync, { passive: true })
      window.addEventListener('resize', sync)
      return () => {
        window.removeEventListener('scroll', sync)
        window.removeEventListener('resize', sync)
        el.style.removeProperty('--sfa-edge')
        el.style.removeProperty('--sfa-opacity')
      }
    })
    return () => motion.revert()
  }, [])
  return (
    <figure
      ref={scan}
      className="sfa-scan"
      role="img"
      aria-label="A gold light reveals the machined face of an aluminium extrusion"
    >
      <img src={images.profile} width="2172" height="724" alt="" decoding="async" loading="lazy" />
      <svg
        className="sfa-drawing"
        aria-hidden="true"
        viewBox="900 0 1272 724"
        fill="none"
        stroke="#fac472"
        strokeWidth="1.35"
        strokeLinejoin="round"
      >
        <defs>
          <path
            id="sfa-contour"
            d="M1189 186 L1296 200 Q1314 202 1314 221 V251 L1277 247 V270 L1299 296 L1357 303 L1385 278 V257 L1352 253 V226 Q1352 205 1371 210 L1558 234 Q1576 238 1576 256 V386 Q1576 404 1559 401 L1522 395 V351 L1498 347 L1465 370 V433 L1498 467 L1523 471 V424 L1560 431 Q1576 434 1576 450 V618 Q1576 641 1556 637 L1466 620 Q1445 617 1445 602 V565 L1476 570 V546 L1450 518 L1395 510 L1369 530 V548 L1401 553 V584 Q1401 604 1382 601 L1185 569 Q1169 565 1169 549 V437 Q1169 419 1183 422 L1210 427 V462 L1230 466 L1256 443 V380 L1234 352 L1210 349 V368 L1183 366 Q1169 364 1169 351 V210 Q1169 188 1189 186 Z"
          />
        </defs>
        <g opacity=".49">
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <use
              key={i}
              href="#sfa-contour"
              transform={'translate(' + (i * 134 + 76) + ' ' + (-i * 43 - 23) + ')'}
            />
          ))}
        </g>
        <g strokeWidth="1" opacity=".73">
          <path d="M1189 186l850 -220 M1296 200l930 -249 M1371 210l900 -250 M1558 234l720 -214 M1576 256l700 -212 M1576 391l700 -244 M1576 450l700 -250 M1567 634l720 -282 M1522 395l711 -249 M1465 370l720 -242 M1498 467l710 -260 M1401 553l800 -295 M1185 569l1050 -407 M1169 437l870 -300 M1183 366l850 -277 M1314 251l890 -250" />
        </g>
        <use href="#sfa-contour" fill="#0b0d10" strokeWidth="2" />
        <path d="M1200 218L1258 225V270L1294 316L1365 325L1411 290V249L1546 267V335L1494 325L1439 366V441L1490 491L1546 500V596L1472 585V562L1460 533L1414 487L1345 478L1308 509V566L1198 548V492L1240 498L1280 456V372L1240 320L1198 314Z" />
      </svg>
      <i className="sfa-beam" aria-hidden="true" />
    </figure>
  )
}

export default function Manufacturing({ content }) {
  return (
    <section id="manufacturing" aria-labelledby="sfa-vision-title">
      <div className="sfa-wrap sfa-vision">
        <div className="sfa-process">
          <small>{content.label}</small>
          <h2 id="sfa-vision-title">{content.heading}</h2>
          <p>{content.intro}</p>
          <Link prefetch={false} className="sfa-link" href={content.href}>
            {content.cta}
          </Link>
        </div>
        <ProfileScan />
      </div>
    </section>
  )
}
