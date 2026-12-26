const assert = require('node:assert/strict')
const { chromium } = require('playwright')
const { checkMainMenu, checkNativeWheel } = require('./navigation.cjs')
const base = process.env.SFA_URL || 'http://127.0.0.1:3187'
const route = '/sustainability'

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
      const motion = width === 1440 || width === 390
      const page = await browser.newPage({
        viewport: { width, height: 844 },
        hasTouch: width <= 1220,
        reducedMotion: 'reduce',
      })
      page.setDefaultTimeout(7000)
      page.on('pageerror', (error) => errors.push(error.message))
      page.on('response', (r) => {
        if (r.status() >= 400) errors.push(r.url())
      })
      await page.goto(base + (width === 820 ? '/aluminium-manufacturing' : '/'))
      if (entry === '.sfa-navigation') await page.click('.sfa-menu')
      await page.locator(entry + ' a[href="' + route + '"]').click()
      await page.waitForURL(base + route)
      if (motion) {
        await page.emulateMedia({ reducedMotion: 'no-preference' })
        await page.reload()
        await page.waitForSelector('main > section:first-child [data-sfa-reveal=entered]')
      }
      await page.evaluate(() => document.fonts.ready)
      await checkMainMenu(page.locator(width <= 1220 ? '.sfa-navigation' : 'header nav'))
      for (const menu of ['header nav', '.sfa-navigation', 'footer nav']) {
        assert.equal(await page.locator(menu + ' [aria-current=page]').getAttribute('href'), route)
      }
      assert.equal(await page.title(), 'Sustainable Aluminium Manufacturing | Saifi Aluminium')
      assert.equal(
        await page.locator('h1').textContent(),
        'A Material for Tomorrow. A Responsibility Today',
      )
      assert.equal(await page.locator('video,canvas').count(), 0)
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)
      assert.deepEqual(await page.locator('article h2').allTextContents(), [
        'Material Efficiency',
        'Circularity & Recycling',
        'Energy-Conscious Manufacturing',
        'Responsible Industrial Growth',
      ])
      if (width === 1440) await checkNativeWheel(page)
      const rows = page.locator('.sfa-sustain-row')
      assert.equal(await rows.count(), 2)
      for (const [i, row] of (await rows.all()).entries()) {
        await row.scrollIntoViewIfNeeded()
        const image = row.locator('img')
        await image.evaluate((el) => el.decode())
        assert.equal(
          await image.getAttribute('src'),
          i === 0 ? '/sustainability-profiles.webp' : '/sustainability-solar.webp',
        )
        const pic = await image.boundingBox()
        const text = await row.locator('article').first().boundingBox()
        if (width <= 800) assert(pic.y + pic.height <= text.y)
        else if (i === 0) assert(pic.x + pic.width <= text.x)
        else assert(text.x + text.width <= pic.x)
      }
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
      console.log('Sustainability', width, 'OK')
    }
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
  }
})()
