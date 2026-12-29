const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const { checkMainMenu } = require('./navigation.cjs')
const base = process.env.SFA_URL || 'http://127.0.0.1:3187'
;(async () => {
  const b = await chromium.launch({ channel: 'msedge' })
  try {
    const p = await b.newPage({ hasTouch: true, isMobile: true })
    p.setDefaultTimeout(6000)
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    const menu = p.locator('.sfa-menu-panel')
    const trigger = p.locator('.sfa-menu')
    async function checkPosition() {
      await menu.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)))
      const box = await menu.boundingBox()
      const icon = await trigger.boundingBox()
      const { width, height } = p.viewportSize()
      assert(
        Math.abs(box.x + box.width - icon.x - icon.width) < 1,
        'Menu must align to the right of the trigger',
      )
      assert(
        Math.abs(box.y - icon.y - icon.height - 6) < 1,
        'Menu must open directly beneath the trigger',
      )
      assert(box.x > 0 && box.y + box.height < height && box.x + box.width < width)
    }
    for (const [route, width, height] of [
      ['/industries', 477, 636],
      ['/about-us', 390, 844],
      ['/aluminium-manufacturing', 412, 915],
      ['/aluminium-products', 320, 568],
      ['/', 375, 812],
      ['/industries', 820, 390],
    ]) {
      await p.setViewportSize({ width, height })
      const reduced = width === 320
      await p.emulateMedia({ reducedMotion: reduced ? 'reduce' : 'no-preference' })
      await p.goto(base + route)
      await p.evaluate(() => document.fonts.ready)
      await trigger.tap()
      await menu.waitFor()
      await checkPosition()
      assert.equal(await trigger.getAttribute('aria-expanded'), 'true')
      assert.equal(
        await menu.evaluate((el) => getComputedStyle(el).animationName),
        reduced ? 'none' : 'sfa-menu-in',
      )
      if (route === '/') {
        assert.equal(await menu.locator('.sfa-navigation a').count(), 0)
        assert.equal(await menu.locator('.sfa-navigation span').count(), 5)
        await menu.locator('.sfa-navigation span').first().tap()
        assert.equal(p.url(), base + '/')
        assert(await menu.isVisible())
      } else {
        await checkMainMenu(menu.locator('.sfa-navigation'))
      }
      assert(await menu.locator('.sfa-logo img').evaluate((i) => i.naturalWidth > 0))
      assert.equal(await menu.locator('.sfa-menu-socials svg').count(), 3)
      assert(
        await menu
          .locator('.sfa-navigation > *')
          .first()
          .evaluate((el) => parseFloat(getComputedStyle(el).fontSize) <= 17),
      )
      await p.screenshot({ path: 'test-results/mobile-menu-' + width + '.png' })
      if (width === 820) {
        const { x, y } = await menu.boundingBox()
        const client = await p.context().newCDPSession(p)
        const touch = (type, offset) =>
          client.send('Input.dispatchTouchEvent', {
            type,
            touchPoints: offset ? [{ x: x + 100, y: y + offset }] : [],
          })
        await touch('touchStart', 240)
        for (const delta of [190, 140, 90, 40]) {
          await touch('touchMove', delta)
          await p.waitForTimeout(40)
        }
        await touch('touchEnd')
        await p.waitForFunction(() => document.querySelector('.sfa-menu-panel').scrollTop > 0)
        assert.equal(await p.evaluate(() => scrollY), 0)
      }
      await p.touchscreen.tap(8, 15)
      await menu.waitFor({ state: 'hidden' })
      await trigger.tap()
      await menu.waitFor()
      await p.keyboard.press('Escape')
      await menu.waitFor({ state: 'hidden' })
      // Native dialog close fires after the browser has hidden the panel.
      await p.locator('.sfa-menu[aria-expanded="false"]').waitFor()
      console.log(route, width, 'OK')
    }
    await trigger.tap()
    await menu.waitFor()
    await p.setViewportSize({ width: 390, height: 844 })
    await p.waitForTimeout(350)
    await checkPosition()
    await p.setViewportSize({ width: 1440, height: 900 })
    await menu.waitFor({ state: 'hidden' })
    assert.deepEqual(errors, [])
    console.log('Menu rotation and desktop resize OK')
  } finally {
    await b.close()
  }
})()
