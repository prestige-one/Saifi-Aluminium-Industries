const { checkMainMenu, checkNativeWheel } = require('./navigation.cjs')
const assert = require('node:assert/strict')
const { chromium } = require('playwright')
const base = process.env.SFA_URL || 'http://127.0.0.1:3187'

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
      const phone = width <= 800
      const motion = width === 1440 || width === 390
      const page = await browser.newPage({
        viewport: { width, height: 844 },
        hasTouch: width <= 1220,
        reducedMotion: 'reduce',
      })
      page.setDefaultTimeout(7000)
      page.on('pageerror', (error) => errors.push(error.message))
      page.on('response', (response) => {
        if (response.status() >= 400) errors.push(response.url())
      })
      await page.goto(base + '/about-us')
      if (entry === '.sfa-navigation') await page.click('.sfa-menu')
      await page.locator(entry + ' a[href="/industries"]').click()
      await page.waitForURL(base + '/industries')
      if (motion) {
        await page.emulateMedia({ reducedMotion: 'no-preference' })
        await page.reload()
        await page.waitForSelector('main > section:first-child [data-sfa-reveal=entered]')
      }
      await page.evaluate(() => document.fonts.ready)
      await checkMainMenu(page.locator(width <= 1220 ? '.sfa-navigation' : 'header nav'))
      for (const nav of ['header nav', '.sfa-navigation', 'footer nav']) {
        assert.equal(
          await page.locator(nav + ' [aria-current=page]').getAttribute('href'),
          '/industries',
        )
      }
      assert.equal(await page.locator('h1').textContent(), 'Aluminium for a World in Progress')
      assert.equal(await page.locator('main p').count(), 8)
      assert.equal(await page.locator('main button, video, canvas').count(), 0)
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)
      if (width === 1440) await checkNativeWheel(page)
      const articles = page.locator('.sfa-sector-grid article')
      assert.equal(await articles.count(), 4)
      for (const el of await articles.all()) {
        await el.scrollIntoViewIfNeeded()
        await el.locator('img').evaluate((img) => img.decode())
      }
      const boxes = await articles.evaluateAll((els) => els.map((el) => el.getBoundingClientRect().top))
      if (phone) assert(boxes.every((top, i) => i === 0 || top > boxes[i - 1]))
      else assert(boxes[0] === boxes[1] && boxes[2] === boxes[3] && boxes[2] > boxes[0])
      await page.locator('.sfa-collaboration').scrollIntoViewIfNeeded()
      if (motion) {
        await page.waitForSelector('.sfa-collaboration[data-sfa-reveal=entered]')
        assert.equal(await page.locator('main [data-sfa-reveal=entered]').count(), 3)
      } else assert.equal(await page.locator('[data-sfa-reveal]').count(), 0)
      await page.locator('footer .sfa-primary').click()
      await page.waitForSelector('dialog[open] form')
      await page.keyboard.press('Escape')
      await page.click('.sfa-back-top')
      await page.waitForFunction(() => scrollY === 0)
      await page.close()
      console.log('Industries', width, 'OK')
    }
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
  }
})()
