const { chromium } = require('playwright'),
  assert = require('node:assert/strict')
const url = process.env.SFA_URL || 'http://127.0.0.1:3187'
async function checkTop(page, touch = false) {
  const link = page.getByRole('link', { name: 'Back to top' })
  await page.evaluate(() =>
    scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }),
  )
  await link.waitFor({ state: 'visible', timeout: 3000 })
  await page.waitForTimeout(350)
  const bottom = await page.evaluate(() => scrollY)
  assert(
    await link.evaluate((el) => {
      const r = el.getBoundingClientRect()
      return (
        r.right <= innerWidth &&
        r.bottom <= innerHeight &&
        innerWidth - r.right < 40 &&
        innerHeight - r.bottom < 40 &&
        [...document.querySelectorAll('footer nav a')].every((a) => {
          const b = a.getBoundingClientRect()
          return b.right <= r.left || b.bottom <= r.top || b.top >= r.bottom
        })
      )
    }),
  )
  if (touch) await link.tap()
  else await link.click()
  await page.waitForFunction((start) => scrollY > 0 && scrollY < start, bottom, { timeout: 2000 })
  await page.waitForFunction(() => scrollY === 0, null, { timeout: 3000 })
  await page.locator('.sfa-back-top').waitFor({ state: 'hidden', timeout: 1500 })
  assert.equal(await page.locator('#home').getAttribute('data-mode'), 'end')
  console.log('Smooth return to top passed', page.viewportSize().width)
}
;(async () => {
  const b = await chromium.launch({ channel: 'msedge', args: ['--enable-unsafe-swiftshader'] })
  try {
    const page = await b.newPage({
      viewport: { width: 1440, height: 900 },
      reducedMotion: 'no-preference',
    })
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.goto(url)
    await page.waitForSelector('#home[data-mode=active]')
    const pos = () => page.evaluate(() => scrollY)
    const step = async (id, delta = 110) => {
      const target = await page
        .locator('#' + id)
        .evaluate((el) =>
          Math.round(
            Math.min(
              scrollY + el.getBoundingClientRect().top,
              document.documentElement.scrollHeight - innerHeight,
            ),
          ),
        )
      await page.mouse.wheel(0, delta)
      await page.waitForTimeout(1050)
      const y = await pos()
      console.log(id, target, y)
      assert(Math.abs(y - target) < 2)
    }
    await page.mouse.wheel(0, 200)
    await page.waitForTimeout(200)
    assert.equal(await pos(), 0)
    await page.click('.sfa-skip')
    await page.waitForTimeout(200)
    await page.mouse.move(400, 320)
    await page.mouse.wheel(0, 110)
    await page.waitForTimeout(380)
    const mid = await pos()
    assert(mid > 0 && mid < 900)
    for (const d of [90, 70, 55, 35, 15, 10, 5, 2]) {
      await page.mouse.wheel(0, d)
      await page.waitForTimeout(68)
    }
    assert.equal(await pos(), 900)
    await page.waitForTimeout(220)
    await step('group')
    await step('products')
    await page.evaluate(() => document.querySelector('footer .sfa-primary').click())
    await page.waitForSelector('.sfa-modal[open]')
    const before = await pos()
    await page.mouse.wheel(0, 125)
    await page.waitForTimeout(350)
    assert.equal(await pos(), before)
    await page.keyboard.press('Escape')
    for (const id of ['manufacturing', 'industries', 'sustainability']) await step(id)
    await step('industries', -100)
    await checkTop(page)
    await page.evaluate(() => scrollTo({ top: 900, behavior: 'instant' }))
    await step('home', -110)
    await page.mouse.wheel(0, -150)
    await page.waitForTimeout(250)
    assert(await page.evaluate(() => document.documentElement.classList.contains('sfa-pinned')))
    await page.click('.sfa-skip')
    await page.setViewportSize({ width: 1280, height: 440 })
    await page.mouse.move(320, 220)
    await page.waitForTimeout(200)
    console.log(
      await page.evaluate(() => [
        innerWidth,
        innerHeight,
        scrollY,
        matchMedia('(hover:hover) and (pointer:fine)').matches,
        document.querySelector('#home').dataset.mode,
      ]),
    )
    await step('about')
    const bottom = await page
      .locator('#about')
      .evaluate((el) => el.getBoundingClientRect().bottom + scrollY - innerHeight)
    if (bottom > 442) {
      await page.mouse.wheel(0, 120)
      await page.waitForTimeout(1050)
      assert(Math.abs((await pos()) - bottom) < 2)
    }
    await step('group')
    await step('products')
    await page.setViewportSize({ width: 1024, height: 800 })
    await page.evaluate(() => scrollTo({ top: 800, behavior: 'instant' }))
    await page.mouse.wheel(0, 120)
    await page.waitForTimeout(980)
    assert.equal(await pos(), 920)
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.evaluate(() => scrollTo({ top: 900, behavior: 'instant' }))
    await page.waitForTimeout(120)
    await page.mouse.wheel(0, 100)
    await page.waitForTimeout(980)
    assert.equal(await pos(), 1000)
    assert.deepEqual(errors, [])
    await page.close()
    for (const [width, height] of [
      [390, 844],
      [820, 1180],
      [1180, 820],
    ]) {
      const p = await b.newPage({
        viewport: { width, height },
        hasTouch: true,
        isMobile: true,
        reducedMotion: 'no-preference',
      })
      await p.goto(url)
      await p.click('.sfa-skip')
      await p.evaluate(() => scrollTo({ top: innerHeight, behavior: 'instant' }))
      const client = await p.context().newCDPSession(p)
      const touch = (type, y) =>
        client.send('Input.dispatchTouchEvent', { type, touchPoints: y ? [{ x: 90, y }] : [] })
      await touch('touchStart', 450)
      for (let i = 1; i <= 6; i++) {
        await touch('touchMove', 450 - i * 20)
        await p.waitForTimeout(60)
      }
      await p.waitForTimeout(180)
      await touch('touchEnd')
      await p.waitForTimeout(950)
      const moved = await p.evaluate(() => scrollY - innerHeight)
      console.log('native touch', width, moved)
      assert(moved > 25 && moved < 210)
      await checkTop(p, true)
      await p.close()
    }
    console.log('Scroll checks passed')
  } finally {
    await b.close()
  }
})()
