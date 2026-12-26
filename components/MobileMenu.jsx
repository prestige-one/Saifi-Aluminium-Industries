import { useEffect, useRef, useState } from 'react'

import ContactDetails from './ContactDetails'

export default function MobileMenu({ logo, children }) {
  const trigger = useRef(null)
  const panel = useRef(null)
  const [open, setOpen] = useState(false)

  function position() {
    const rect = trigger.current.getBoundingClientRect()
    if (!rect.width) return panel.current.close()
    panel.current.style.setProperty('--sfa-menu-top', Math.max(8, rect.bottom + 6) + 'px')
    panel.current.style.right = Math.max(12, document.documentElement.clientWidth - rect.right) + 'px'
  }

  useEffect(() => {
    if (!open) return
    const observer = new ResizeObserver(position)
    observer.observe(trigger.current.closest('header'))
    return () => observer.disconnect()
  }, [open])

  function show() {
    panel.current.showModal()
    panel.current.scrollTop = 0
    position()
    setOpen(true)
  }

  return (
    <>
      <button
        ref={trigger}
        type="button"
        className="sfa-menu"
        aria-label="Open menu"
        aria-haspopup="dialog"
        aria-controls="sfa-mobile-menu"
        aria-expanded={open}
        onClick={show}
      >
        <i />
        <i />
      </button>
      <dialog
        ref={panel}
        className="sfa-menu-panel"
        id="sfa-mobile-menu"
        aria-label="Main menu"
        onClose={() => setOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget || event.target.closest('a')) panel.current.close()
        }}
      >
        <div className="sfa-menu-body">
          <div className="sfa-menu-brand">
            <button type="button" aria-label="Close menu" onClick={() => panel.current.close()}>
              <svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" strokeWidth="1.5">
                <path d="m5 5 14 14M19 5 5 19" />
              </svg>
            </button>
            {logo}
          </div>
          <div className="sfa-navigation" role="navigation" aria-label="Main">
            {children}
          </div>
          <ContactDetails className="sfa-menu-contacts" />
        </div>
      </dialog>
    </>
  )
}
