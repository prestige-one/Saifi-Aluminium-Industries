const { checkMainMenu, checkNativeWheel } = require('./navigation.cjs')
const assert = require('node:assert/strict')
const { chromium } = require('playwright')
const url = process.env.SFA_URL || 'http://127.0.0.1:3187'
;(async () => {
  const browser = await chromium.launch({ channel: 'msedge' })
  try {
    const errors = []
    for (const width of [1440, 390, 820]) {
      const mobile = width < 1221
      const reduced = width === 820
      const p = await browser.newPage({
        viewport: { width, height: 844 },
        hasTouch: mobile,
        reducedMotion: reduced ? 'reduce' : 'no-preference',
      })
      p.setDefaultTimeout(6000)
      p.on('pageerror', (e) => errors.push(e.message))
      p.on('response', (r) => {
        if (r.status() >= 400) errors.push(r.url())
      })
      await p.goto(url + '/about-us')
      await p.evaluate(() => document.fonts.ready)
      assert.equal(await p.locator('canvas, video').count(), 0)
      assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), width)
      assert.equal(await p.locator('main h2').count(), 7)
      assert.equal(await p.locator('main p').count(), 12)
      assert.equal(await p.locator('.sfa-year').innerText(), '1968')
      assert.equal(await p.locator('.sfa-era, .sfa-track-line').count(), 0)
      assert.equal(await p.locator('.sfa-core article').count(), 4)
      const banner = p.locator('.sfa-about-banner')
      const image = banner.locator('img.sfa-inner-shot')
      await image.evaluate((el) => el.decode())
      assert.equal(await banner.evaluate((el) => el.getAnimations({ subtree: true }).length), 0)
      assert.equal(await image.evaluate((el) => getComputedStyle(el).transform), 'none')
      if (reduced) {
        assert.equal(await p.locator('[data-sfa-reveal]').count(), 0)
      } else {
        await p.waitForSelector('.sfa-story[data-sfa-reveal=entered]')
        assert.equal(await p.locator('.sfa-precise').getAttribute('data-sfa-reveal'), 'pending')
        if (!mobile) await checkNativeWheel(p)
      }
      await p.locator('header .sfa-outline').click()
      await p.waitForSelector('dialog[open] form')
      await p.keyboard.press('Escape')
      await p.waitForSelector('dialog[open]', { state: 'detached' })
      for (const block of [
        '.sfa-origin',
        '.sfa-goals',
        '.sfa-core',
        '.sfa-precise',
        '.sfa-letter',
        '.sfa-final .sfa-wrap',
        '.sfa-foot',
      ]) {
        await p
          .locator(block)
          .evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
        if (!reduced) await p.waitForSelector(block + '[data-sfa-reveal=entered]')
      }
      const cards = await p.locator('.sfa-aim').evaluateAll(async (elements) =>
        Promise.all(
          elements.map(async (card) => {
            const img = card.querySelector('img')
            await img.decode()
            const { top, left, right } = card.getBoundingClientRect()
            const image = img.getBoundingClientRect()
            return {
              top,
              heading: card.querySelector('h2').getBoundingClientRect().top,
              source: img.currentSrc,
              crop:
                Math.abs(image.left - left) < 1
                  ? 'left'
                  : Math.abs(image.right - right) < 1
                    ? 'right'
                    : null,
            }
          }),
        ),
      )
      assert.deepEqual(
        cards.map((card) => card.crop),
        ['left', 'right'],
      )
      assert.equal(cards[0].source, cards[1].source)
      if (width <= 800) assert(cards[0].top < cards[1].top)
      else assert.equal(cards[0].heading, cards[1].heading)
      await p.locator('.sfa-letter img').evaluate((el) => el.decode())
      await p.locator('footer .sfa-primary').click()
      await p.waitForSelector('dialog[open] form')
      await p.click('.sfa-close')
      await p.click('.sfa-back-top')
      await p.waitForFunction(() => scrollY === 0)
      if (mobile) await p.click('.sfa-menu')
      const menu = p.locator(mobile ? '.sfa-navigation' : 'header nav')
      assert.equal(await menu.locator('[aria-current=page]').getAttribute('href'), '/about-us')
      assert.equal(await menu.locator('[href="/aluminium-products"]').count(), 1)
      await checkMainMenu(menu)
      if (mobile) await p.keyboard.press('Escape')
      // Return via Home with the opening sequence skipped so the About CTA is immediately reachable.
      await p.emulateMedia({ reducedMotion: 'reduce' })
      await p.locator('footer nav a[href="/"]').click()
      await p.waitForURL(url + '/')
      assert.equal(
        await p.locator('header nav a[href="/about-us"],footer nav a[href="/about-us"]').count(),
        2,
      )
      await p.locator('#about .sfa-link').click()
      await p.waitForURL(url + '/about-us')
      await p.close()
      console.log('About Us', width, 'OK')
    }
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
  }
})()
