// Only capture the intro at the top of the page. Modal scroll, browser zoom
// and normal page navigation remain native.
export function bindJourneyInput(el, seek, finish, atEnd) {
  const html = document.documentElement
  const bodySections = [...document.querySelectorAll('#sfa-root > main,#sfa-root > footer')]
  let touchY = null,
    lastScroll = 0
  let locked = false
  function lock(value) {
    if (locked === value) return
    locked = value
    html.classList.toggle('sfa-pinned', value)
    bodySections.forEach((section) => (section.inert = value))
  }
  function consume(event, dy) {
    if (
      !dy ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      event.target.closest?.('dialog') ||
      document.querySelector('dialog[open]')
    )
      return
    if (!locked && window.scrollY > 1) return
    const now = performance.now()
    if (atEnd() && dy > 0) {
      // Drain residual trackpad inertia, allowing the next distinct gesture through.
      if (now - lastScroll > 110) return
      event.preventDefault()
      lastScroll = now
      return
    }
    event.preventDefault()
    lastScroll = now
    lock(true)
    seek(dy)
  }
  function wheel(e) {
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX))
      consume(e, e.deltaY * (e.deltaMode === 1 ? 18 : e.deltaMode === 2 ? innerHeight : 1))
  }
  function start(e) {
    touchY = e.touches.length === 1 ? e.touches[0].clientY : null
    lastScroll = 0
  }
  function move(e) {
    if (touchY === null || e.touches.length !== 1) return
    const y = e.touches[0].clientY
    consume(e, (touchY - y) * 2.2)
    touchY = y
  }
  function key(e) {
    if (e.target.closest?.('button,input,textarea,a,dialog,select,[contenteditable]')) return
    const delta = {
      ArrowDown: 125,
      ArrowUp: -125,
      PageDown: 440,
      PageUp: -440,
      ' ': e.shiftKey ? -320 : 320,
      Home: -2200,
      End: 2200,
    }[e.key]
    if (delta) {
      lastScroll = 0
      consume(e, delta)
    }
  }
  function link(e) {
    const a = e.target.closest('a[href^="#"]')
    if (!locked || !a?.hash || a.hash === '#home' || e.ctrlKey || e.metaKey || e.shiftKey) return
    finish()
  }
  window.addEventListener('wheel', wheel, { passive: false })
  window.addEventListener('touchstart', start, { passive: true })
  window.addEventListener('touchmove', move, { passive: false })
  window.addEventListener('keydown', key)
  el.addEventListener('click', link, true)
  return {
    lock,
    dispose() {
      lock(false)
      window.removeEventListener('wheel', wheel)
      window.removeEventListener('keydown', key)
      window.removeEventListener('touchstart', start)
      window.removeEventListener('touchmove', move)
      el.removeEventListener('click', link, true)
    },
  }
}
