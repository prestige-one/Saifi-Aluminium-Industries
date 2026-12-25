'use client'
import { createContext, useContext, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import { usePathname } from 'next/navigation'
import BackToTop from './BackToTop'
import Placeholder from './Placeholder'
import images from './images'
import copy from './content.json'
import { useSectionFade } from './useSectionFade'

const Dialog = dynamic(() => import('./Dialog'), { ssr: false })
const SiteContext = createContext(null)
export const useSite = () => useContext(SiteContext)
const { links } = copy
const pages = { 1: '/about-us', 2: copy.products.href }
const footerSections = { 0: '#home', 3: '#industries', 4: '#manufacturing', 5: '#sustainability' }
const mainLinks = [1, 2, 3, 4, 5]
const footerLinks = [0, ...mainLinks, 6]
function Logo() {
  const { home } = useSite()
  return (
    <a href={home ? '#home' : '/'} className="sfa-logo" aria-label="Saifi Aluminium Industries home">
      <img src={images.logo} width="467" height="137" alt="Saifi Aluminum" />
    </a>
  )
}

function Nav({ footer = false, close }) {
  const { home } = useSite()
  const pathname = usePathname()
  const items = footer ? footerLinks : mainLinks
  return items.map((i) => {
    let href = pages[i]
    if (footer && footerSections[i]) {
      href = home ? footerSections[i] : i === 0 ? '/' : '/' + footerSections[i]
    }
    if (!href) {
      return footer ? <Placeholder key={i}>{links[i]}</Placeholder> : <span key={i}>{links[i]}</span>
    }
    return (
      <a key={i} href={href} aria-current={pathname === href ? 'page' : undefined} onClick={close}>
        {links[i]}
      </a>
    )
  })
}

export function Header() {
  const menu = useRef(null)
  const { home, contact } = useSite()
  return (
    <>
      <header className={home ? undefined : 'sfa-wrap'}>
        <Logo />
        <nav>
          <Nav />
        </nav>
        <div className="sfa-right">
          <button className="sfa-outline" onClick={contact}>
            Business Enquiries
          </button>
          <button className="sfa-menu" aria-label="Open menu" onClick={() => menu.current.showModal()}>
            <i />
            <i />
          </button>
        </div>
      </header>
      <dialog ref={menu} className="sfa-navigation">
        <button onClick={() => menu.current.close()}>Close</button>
        <Nav close={() => menu.current.close()} />
      </dialog>
    </>
  )
}

function Footer() {
  const { contact } = useSite()
  return (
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
            {copy.contact.button}
          </button>
        </div>
      </div>
      <div className="sfa-wrap sfa-foot">
        <Logo />
        <nav>
          <Nav footer />
        </nav>
      </div>
    </footer>
  )
}

export default function SiteFrame({ children, home = false }) {
  const [enquiring, show] = useState(false)
  useSectionFade()
  return (
    <SiteContext.Provider value={{ home, enquiring, contact: () => show(true) }}>
      {children}
      <Footer />
      <BackToTop target={home ? 'home' : 'top'} />
      {enquiring && <Dialog close={() => show(false)} />}
    </SiteContext.Provider>
  )
}
