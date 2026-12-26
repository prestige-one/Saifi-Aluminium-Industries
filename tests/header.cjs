const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const base = process.env.SFA_URL || 'http://127.0.0.1:3187'
;(async () => {
  const browser = await chromium.launch({ channel: 'msedge' })
  try {
    for (const width of [1440, 390, 820]) {
      const mobile = width <= 1220
      const page = await browser.newPage({
        viewport: { width, height: 844 },
        hasTouch: mobile,
        reducedMotion: width === 820 ? 'reduce' : 'no-preference',
      })
      page.setDefaultTimeout(5200)
      const errors = []
      page.on('pageerror', (e) => errors.push(e.message))
      await page.goto(base + '/about-us')
      const logo = page.locator('.sfa-header-row > .sfa-logo img')
      await logo.evaluate((img) => img.decode())
      const original = await logo.elementHandle()
      const header = page.locator('header')
      const routes = [
        '/aluminium-products',
        '/industries',
        '/aluminium-manufacturing',
        '/sustainability',
        '/contact-us',
        '/',
      ]
      for (const route of routes) {
        await page.evaluate(
          (partial) =>
            scrollTo({ top: partial ? 205 : document.body.scrollHeight, behavior: 'instant' }),
          route === '/aluminium-products',
        )
        await page.waitForSelector('header[data-scrolled=true]')
        await header.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)))
        assert(
          await header.evaluate((el) => {
            const r = el.getBoundingClientRect()
            return (
              scrollY > 0 &&
              r.y === 0 &&
              r.width === document.documentElement.clientWidth &&
              /, 0\.\d+\)$/.test(getComputedStyle(el).backgroundColor) &&
              el.contains(document.elementFromPoint(r.width / 2, r.height / 2))
            )
          }),
        )
        if (route === '/') {
          await page.locator('.sfa-header-row > .sfa-logo').click()
        } else if (route === '/contact-us') {
          await page.locator('footer a[href="/contact-us"]').click()
        } else {
          if (mobile) await page.tap('.sfa-menu')
          const nav = page.locator(mobile ? '.sfa-navigation' : 'header nav')
          await nav.locator('a[href="' + route + '"]').click()
        }
        await page.waitForURL(base + route)
        await page.waitForFunction(() => scrollY === 0)
        await page.waitForSelector('header[data-scrolled=false]')
        assert(
          await logo.evaluate(
            (img, initial) => img === initial && img.complete && img.naturalWidth > 0,
            original,
          ),
        )
        assert.equal(await page.locator('dialog[open]').count(), 0)
        if (route === '/contact-us') {
          await page.click('header .sfa-outline')
          await page.waitForFunction(() => {
            const top = document.querySelector('#sfa-contact-enquiry').getBoundingClientRect().top
            return (
              Math.abs(top - document.querySelector('header').getBoundingClientRect().bottom - 24) < 2
            )
          })
        }
      }
      if (width !== 820) await page.click('.sfa-skip')
      await page.evaluate(() => scrollTo({ top: innerHeight, behavior: 'instant' }))
      await page.waitForSelector('header[data-scrolled=true]')
      await page.click('header .sfa-outline')
      await page.waitForSelector('.sfa-modal[open]')
      await page.keyboard.press('Escape')
      assert.deepEqual(errors, [])
      console.log('Fixed header and persistent logo', width, 'OK')
      await page.close()
    }
  } finally {
    await browser.close()
  }
})()
