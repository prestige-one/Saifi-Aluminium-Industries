'use client'
import { createContext, useContext, useEffect, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import BackToTop from './BackToTop'
import MobileMenu from './MobileMenu'
import InnerPageLink, { useHomepagePreview } from './InnerPageLink'
import Placeholder from './Placeholder'
import images from './images'
import copy from './content.json'
import { useSectionFade } from './useSectionFade'

const Dialog = dynamic(() => import('./Dialog'), { ssr: false })
const SiteContext = createContext(null)
export const useSite = () => useContext(SiteContext)
const { links } = copy
const constructionLinks = { 2: 'Products & Services', 3: 'Applications' }
const pages = {
  1: '/about-us',
  2: copy.products.href,
  3: copy.industries.href,
  4: copy.manufacturing.href,
  5: '/sustainability',
  7: '/contact-us',
}
const mainLinks = [1, 2, 3, 4, 5]
const footerLinks = [0, ...mainLinks, 6, 7]
function Logo() {
  const { home } = useSite()
  return (
    <Link
      prefetch={false}
      href={home ? '#home' : '/'}
      className="sfa-logo"
      aria-label="Saifi Aluminium Industries home"
    >
      <img src={images.logo} width="467" height="137" fetchPriority="high" alt="Saifi Aluminum" />
    </Link>
  )
}

function Nav({ footer = false }) {
  const { home } = useSite()
  const pathname = usePathname()
  const items = footer ? footerLinks : mainLinks
  const preview = useHomepagePreview()
  return items.map((i) => {
    const label =
      pathname === '/' || pathname === '/home-9' ? (constructionLinks[i] ?? links[i]) : links[i]
    if (preview) return <span key={i}>{label}</span>
    const href = i === 0 ? (home ? '#home' : '/') : pages[i]
    if (!href) {
      return footer ? <Placeholder key={i}>{links[i]}</Placeholder> : <span key={i}>{links[i]}</span>
    }
    return (
      <Link key={i} prefetch={false} href={href} aria-current={pathname === href ? 'page' : undefined}>
        {label}
      </Link>
    )
  })
}

function Header() {
  const { home, contact } = useSite()
  const isContact = usePathname() === pages[7]
  const marker = useRef(null)
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setScrolled(!entry.isIntersecting))
    observer.observe(marker.current)
    return () => observer.disconnect()
  }, [])

  return (
    <>
      <span className="sfa-header-marker" aria-hidden="true" ref={marker} />
      <header className="sfa-header" data-home={home} data-scrolled={scrolled}>
        <div className="sfa-wrap sfa-header-row">
          <Logo />
          <nav>
            <Nav />
          </nav>
          <div className="sfa-right">
            <InnerPageLink
              className="sfa-outline"
              href={pages[7]}
              onNavigate={(event) => {
                if (!isContact) return
                event.preventDefault()
                contact()
              }}
            >
              Business Enquiries
            </InnerPageLink>
            <MobileMenu logo={<Logo />}>
              <Nav />
            </MobileMenu>
          </div>
        </div>
      </header>
    </>
  )
}

function Footer() {
  const { contact } = useSite()
  const pathname = usePathname()
  const isContact = pathname === pages[7]
  return (
    <footer id="contact">
      {!isContact && (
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
              {copy.contact.button}
            </button>
          </div>
        </div>
      )}
      <div className="sfa-wrap sfa-foot">
        <Logo />
        <nav>
          <Nav footer />
        </nav>
      </div>
    </footer>
  )
}

export default function SiteFrame({ children }) {
  const pathname = usePathname()
  const home = pathname === '/' || /^\/home-(?:[1-9]|10)$/.test(pathname)
  const [enquiring, show] = useState(false)
  useSectionFade(pathname)
  useEffect(() => {
    show(false)
  }, [pathname])
  function contact() {
    const inline = document.getElementById('sfa-contact-enquiry')
    if (!inline) return show(true)
    // Measure the final layout even when the entrance animation is still running.
    inline.closest('[data-sfa-reveal]')?.removeAttribute('data-sfa-reveal')
    inline.focus({ preventScroll: true })
    inline.scrollIntoView({
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      block: 'start',
    })
  }
  return (
    <SiteContext.Provider value={{ home, enquiring, contact }}>
      <Header />
      {children}
      <Footer />
      <BackToTop key={pathname} target={home ? 'home' : 'top'} />
      {enquiring && <Dialog close={() => show(false)} />}
    </SiteContext.Provider>
  )
}
