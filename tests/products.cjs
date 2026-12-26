const { checkMainMenu, checkNativeWheel } = require('./navigation.cjs')
const assert = require('node:assert/strict')
const { chromium } = require('playwright')
const base = process.env.SFA_URL || 'http://127.0.0.1:3187'
const route = '/aluminium-products'

;(async () => {
  const browser = await chromium.launch({ channel: 'msedge' })
  try {
    const errors = []
    for (const width of [1440, 390, 820, 320]) {
      const mobile = width <= 1220
      const p = await browser.newPage({
        viewport: { width, height: 844 },
        hasTouch: mobile,
        reducedMotion: 'reduce',
      })
      p.setDefaultTimeout(6500)
      p.on('pageerror', (e) => errors.push(e.message))
      p.on('response', (r) => {
        if (r.status() >= 400) errors.push(r.url())
      })
      await p.goto(base)
      for (const selector of ['header nav', '.sfa-navigation', '.sfa-end', '#products', 'footer nav']) {
        assert.equal(await p.locator(selector + ' a[href="' + route + '"]').count(), 1)
      }
      if (width === 390) {
        await p.click('.sfa-menu')
        await p.click('.sfa-navigation a[href="' + route + '"]')
      } else if (width === 1440) await p.click('header nav a[href="' + route + '"]')
      else await p.click('#products .sfa-link')
      await p.waitForURL(base + route)
      const motion = width === 1440 || width === 390
      if (motion) {
        await p.emulateMedia({ reducedMotion: 'no-preference' })
        await p.reload()
        await p.waitForSelector('.sfa-preface[data-sfa-reveal=entered]')
      }
      await checkMainMenu(p.locator(mobile ? '.sfa-navigation' : 'header nav'))
      assert.equal(await p.locator('header nav [aria-current=page]').getAttribute('href'), route)
      assert.equal(await p.locator('footer nav [aria-current=page]').getAttribute('href'), route)
      assert.equal(await p.locator('.sfa-entry').count(), 5)
      assert.equal(await p.locator('video,canvas').count(), 0)
      assert.equal(await p.locator('h1').count(), 1)
      assert(!(await p.locator('main').innerText()).includes('Target keyword'))
      await p.evaluate(() => document.fonts.ready)
      const gaps = await p
        .locator('main > section')
        .evaluateAll((els) => els.map((e) => parseFloat(getComputedStyle(e).paddingTop)))
      assert(gaps.length === 4 && gaps.every((n) => n === gaps[0] && n >= 56 && n <= 100))
      assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), width)
      if (!mobile) await checkNativeWheel(p)
      for (const part of ['.sfa-profiles', '.sfa-custom-profile', '.sfa-facade']) {
        const el = p.locator(part)
        await el.evaluate((e) => e.scrollIntoView({ behavior: 'instant', block: 'center' }))
        if (motion) await p.waitForSelector(part + '[data-sfa-reveal=entered]')
        await el.locator('img').evaluateAll((els) => Promise.all(els.map((img) => img.decode())))
      }
      const cards = await p.locator('.sfa-profiles img').evaluateAll((imgs) => imgs.map((i) => i.src))
      assert.equal(new Set(cards).size, 3)
      const layout = await p.locator('.sfa-custom .sfa-wrap').evaluate((wrap) => ({
        clip: getComputedStyle(wrap).clipPath,
        left: wrap.querySelector('h2').getBoundingClientRect().left,
        expected: document.querySelector('.sfa-profiles').getBoundingClientRect().left,
      }))
      assert.equal(layout.clip, 'none', 'The home wireframe animation must not clip the product copy')
      assert(Math.abs(layout.left - layout.expected) < 1, 'Custom Solutions must align with the cards')
      const facade = p.locator('.sfa-facade')
      assert.equal(await facade.locator('button').count(), 0)
      assert.equal(await facade.locator('img').count(), 1)
      const geometry = await facade.evaluate((section) => {
        const heading = section.querySelector('h2').getBoundingClientRect()
        const copy = section.querySelector('p').getBoundingClientRect()
        const image = section.querySelector('img').getBoundingClientRect()
        return {
          stacked: copy.top >= heading.bottom,
          below: image.top > Math.max(heading.bottom, copy.bottom),
          fullWidth: Math.abs(image.width - section.getBoundingClientRect().width) < 1,
          ratio: image.width / image.height,
        }
      })
      assert.equal(geometry.stacked, width <= 800)
      assert(geometry.below && geometry.fullWidth)
      assert(Math.abs(geometry.ratio - (width <= 800 ? 2.18 : 3.25)) < 0.01)
      await p.locator('footer .sfa-primary').click()
      await p.waitForSelector('dialog[open] form')
      await p.keyboard.press('Escape')
      await p.click('.sfa-back-top')
      await p.waitForFunction(() => scrollY === 0)
      if (mobile) await p.click('.sfa-menu')
      await p.locator((mobile ? '.sfa-navigation' : 'header nav') + ' a[href="/about-us"]').click()
      await p.waitForURL(base + '/about-us')
      const aboutGap = await p
        .locator('main > section')
        .first()
        .evaluate((e) => parseFloat(getComputedStyle(e).paddingTop))
      assert.equal(gaps[0], aboutGap)
      await p.close()
      console.log('Products & Solutions', width, 'OK')
    }
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
  }
})()
