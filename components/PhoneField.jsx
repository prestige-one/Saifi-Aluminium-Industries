import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { getCountryCallingCode } from 'libphonenumber-js/max'
import flags from 'flag-icons/country.json'
import { countries } from './enquiry'

// The same English names and order must render in Node and the visitor's browser.
const supported = new Set(countries)
export const regions = flags
  .filter(({ code }) => supported.has(code.toUpperCase()))
  .map(({ code, name }) => ({
    code: code.toUpperCase(),
    name,
    dial: '+' + getCountryCallingCode(code.toUpperCase()),
    flag: '/flags/' + code + '.svg',
  }))

function DialOptions({ active, selected, choose, id }) {
  const list = useRef(null)
  useLayoutEffect(() => {
    const root = list.current
    const row = root.children[active]
    if (
      row.offsetTop < root.scrollTop ||
      row.offsetTop + row.offsetHeight > root.scrollTop + root.clientHeight
    ) {
      root.scrollTop = row.offsetTop - (root.clientHeight - row.offsetHeight) / 2
    }
  }, [active])

  useEffect(() => {
    const root = list.current
    // Fetch just the visible flags plus a few rows on either side.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting) continue
          target.src = target.dataset.flag
          observer.unobserve(target)
        }
      },
      { root, rootMargin: '160px 0px' },
    )
    root.querySelectorAll('img').forEach((img) => observer.observe(img))
    return () => observer.disconnect()
  }, [])

  return (
    <ul
      className="sfa-dial-options"
      id={id}
      ref={list}
      role="listbox"
      aria-label="Phone country code"
      onMouseDown={(e) => e.preventDefault()}
    >
      {regions.map(({ code, name, dial, flag }, i) => (
        <li
          key={code}
          id={id + '-' + code}
          role="option"
          aria-selected={code === selected}
          data-active={i === active}
          onClick={() => choose(code)}
        >
          <img data-flag={flag} width="24" height="18" alt="" />
          <span>{name}</span>
          <span className="sfa-dial-code">{dial}</span>
        </li>
      ))}
    </ul>
  )
}

function DialPicker({ id }) {
  const [region, setRegion] = useState('AE')
  const [active, setActive] = useState(-1)
  const button = useRef(null)
  const field = useRef(null)
  const typed = useRef({ text: '', time: 0 })
  const open = active >= 0
  const selected = regions.findIndex((r) => r.code === region)
  const current = regions[selected]

  function show(index) {
    const trigger = button.current
    if (!open) {
      trigger.focus({ preventScroll: true })
      const bounds = trigger.getBoundingClientRect()
      const dialog = trigger.closest('dialog')?.getBoundingClientRect()
      const above =
        bounds.top -
        (dialog?.top ?? document.querySelector('.sfa-header')?.getBoundingClientRect().bottom ?? 0)
      const below = (dialog?.bottom ?? window.innerHeight) - bounds.bottom
      trigger.parentElement.dataset.above = below < 268 && above > below
      trigger.parentElement.style.setProperty(
        '--sfa-list-height',
        Math.max(96, Math.max(above, below) - 12) + 'px',
      )
    }
    setActive(index)
  }

  function close() {
    setActive(-1)
    typed.current.text = ''
  }

  function choose(code) {
    // Keep the existing form change handler and server payload in sync.
    field.current.value = code
    field.current.dispatchEvent(new Event('change', { bubbles: true }))
    close()
    button.current.focus({ preventScroll: true })
  }

  function keyDown(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return
    const key = e.key
    if (key === 'Escape' && open) {
      e.preventDefault()
      close()
    } else if (key === 'ArrowDown' || key === 'ArrowUp') {
      e.preventDefault()
      const next = active + (key === 'ArrowDown' ? 1 : -1)
      show(open ? Math.max(0, Math.min(regions.length - 1, next)) : selected)
    } else if (open && (key === 'Home' || key === 'End')) {
      e.preventDefault()
      show(key === 'Home' ? 0 : regions.length - 1)
    } else if (open && (key === 'Enter' || key === ' ')) {
      e.preventDefault()
      choose(regions[active].code)
    } else if (/^[a-z0-9]$/i.test(key)) {
      const now = performance.now()
      const text = (now - typed.current.time < 800 ? typed.current.text : '') + key.toLowerCase()
      typed.current = { text, time: now }
      const match = regions.findIndex(
        (r) => r.name.toLowerCase().startsWith(text) || r.dial.slice(1).startsWith(text),
      )
      if (match >= 0) show(match)
    }
  }

  return (
    <div className="sfa-dial-picker">
      <select
        hidden
        name="phoneRegion"
        ref={field}
        value={region}
        onChange={(e) => setRegion(e.target.value)}
      >
        {regions.map(({ code }) => (
          <option key={code} value={code}>
            {code}
          </option>
        ))}
      </select>
      <button
        type="button"
        className="sfa-dial"
        ref={button}
        role="combobox"
        aria-label={'Phone country code, ' + current.name + ' ' + current.dial}
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        aria-activedescendant={open ? id + '-' + regions[active].code : undefined}
        onKeyDown={keyDown}
        onBlur={close}
        onClick={() => (open ? close() : show(selected))}
      >
        <img src={current.flag} width="24" height="18" alt="" />
        <span>{current.dial}</span>
      </button>
      {open && <DialOptions id={id} active={active} choose={choose} selected={region} />}
    </div>
  )
}

export default function PhoneField(props) {
  return (
    <div className="sfa-phone">
      <DialPicker id={props.id + '-codes'} />
      <input {...props} type="tel" inputMode="tel" autoComplete="tel-national" />
    </div>
  )
}
