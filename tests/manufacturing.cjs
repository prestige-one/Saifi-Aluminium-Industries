const { checkMainMenu } = require('./navigation.cjs')
const assert = require('node:assert/strict')
const { chromium } = require('playwright')
const base = process.env.SFA_URL || 'http://127.0.0.1:3187'
const route = '/aluminium-manufacturing'

;(async () => {
  const browser = await chromium.launch({ channel: 'msedge' })
  try {
    const errors = []
    for (const [width, entry] of [
      [1440, 'header nav'],
      [390, '.sfa-navigation'],
      [820, 'footer nav'],
      [320, 'footer nav'],
    ]) {
      const page = await browser.newPage({
        viewport: { width, height: 844 },
        hasTouch: width <= 1220,
        reducedMotion: 'reduce',
      })
      page.setDefaultTimeout(8000)
      page.on('pageerror', (e) => errors.push(e.message))
      page.on('response', (r) => {
        if (r.status() >= 400) errors.push(r.url())
      })
      await page.goto(base + '/about-us')
      if (entry === '.sfa-navigation') await page.click('.sfa-menu')
      await page.locator(entry + ' a[href="' + route + '"]').click()
      await page.waitForURL(base + route)
      await page.evaluate(() => document.fonts.ready)
      const menu = page.locator(width <= 1220 ? '.sfa-navigation' : 'header nav')
      await checkMainMenu(menu)
      assert.equal(await menu.locator('[aria-current=page]').getAttribute('href'), route)
      assert.equal(await page.locator('h1').textContent(), 'Where Engineering Meets Industrial Ambition')
      assert.deepEqual(
        await page.locator('.sfa-sector-grid small,.sfa-metrology small').allTextContents(),
        ['01', '02', '03', '04', '05'],
      )
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)
      const video = page.locator('video')
      await page.locator('img.sfa-inner-shot').evaluate((img) => img.decode())
      assert.equal(await video.getAttribute('src'), null)
      if (width === 1440 || width === 390) {
        await page.emulateMedia({ reducedMotion: 'no-preference' })
        await page.reload()
        const playing = () =>
          page.waitForFunction(() => {
            const v = document.querySelector('video')
            return !v.hidden && !v.paused && v.currentTime > 0.12 && v.muted && v.loop && v.playsInline
          })
        await playing()
        const title = await page.locator('h1').boundingBox()
        await page.waitForFunction(() => document.querySelector('video').currentTime > 0.67)
        assert.deepEqual(await page.locator('h1').boundingBox(), title)
        const layout = await page
          .locator('.sfa-inner-shot')
          .evaluateAll((els) =>
            els.map((el) => [
              el.clientWidth,
              el.clientHeight,
              getComputedStyle(el).objectPosition,
              getComputedStyle(el).objectFit,
            ]),
          )
        assert.deepEqual(layout[0], layout[1])
        await page.locator('.sfa-metrology').scrollIntoViewIfNeeded()
        await page.waitForFunction(() => document.querySelector('video').paused)
        await page.waitForSelector('.sfa-metrology [data-sfa-reveal=entered]')
        await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
        await playing()
        await page.emulateMedia({ reducedMotion: 'reduce' })
        await page.waitForFunction(
          () => document.querySelector('video').paused && document.querySelector('video').hidden,
        )
      }
      for (const el of await page.locator('main img').all()) {
        await el.scrollIntoViewIfNeeded()
        await el.evaluate((img) => img.decode())
      }
      await page.locator('footer .sfa-primary').click()
      await page.waitForSelector('dialog[open] form')
      await page.close()
      console.log('Manufacturing', width, 'OK')
    }
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
  }
})()
