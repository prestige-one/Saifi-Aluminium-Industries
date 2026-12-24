const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const url = process.env.SFA_URL || 'http://127.0.0.1:3187'

;(async () => {
  const browser = await chromium.launch({ channel: 'msedge', args: ['--enable-unsafe-swiftshader'] })
  try {
    for (const width of [1280, 390]) {
      const p = await browser.newPage({
        viewport: { width, height: 844 },
        hasTouch: width < 500,
        reducedMotion: 'no-preference',
      })
      const errors = []
      p.on('pageerror', (error) => errors.push(error.message))
      if (width === 390)
        await p.addInitScript(() => {
          window.OffscreenCanvas = undefined
        })
      else
        await p.addInitScript(() => {
          const post = Worker.prototype.postMessage
          Worker.prototype.postMessage = function (data, ...args) {
            if (!data.canvas && typeof data.t === 'number') {
              window.firstPose ??= [data.t, data.x, data.y]
              window.latestTime = data.t
            }
            return post.call(this, data, ...args)
          }
        })
      // Hold back hydration until we have seen the server-rendered opening move.
      let release
      const blocked = new Promise((resolve) => {
        release = resolve
      })
      await p.route('**/_next/static/**/*.js*', async (route) => {
        await blocked
        await route.continue()
      })
      await p.goto(url, { waitUntil: 'commit' })
      const sky = p.locator('.sfa-sky')
      try {
        await sky.waitFor({ timeout: 4000 })
        const samples = await sky.evaluate(async (img) => {
          await img.decode()
          const opening = img.closest('.sfa-opening')
          const read = () => Number(getComputedStyle(opening).scale)
          const first = read()
          await new Promise((resolve) => setTimeout(resolve, 300))
          return [first, read()]
        })
        assert.equal(await p.locator('#home').getAttribute('data-mode'), 'static')
        assert(samples[1] > samples[0], 'Opening should move before hydration')
        console.log(width, 'scale over 300ms before hydration', samples)
      } finally {
        release()
      }
      const engine = width === 390 ? 'light' : 'webgl'
      await p.waitForSelector('[data-engine="' + engine + '"]', { timeout: 9000 })
      if (engine === 'webgl') {
        assert.deepEqual(await p.evaluate(() => window.firstPose), [0, 0, 0])
        assert.equal(await p.locator('.sfa-opening .sfa-film canvas').count(), 1)
        await p.waitForFunction(() => window.latestTime > 0.1, null, { timeout: 4000 })
      }
      await p.waitForFunction(
        () => +document.querySelector('.sfa-chapter:nth-child(2)').style.opacity > 0.9,
        null,
        { timeout: 10000 },
      )
      console.log(width, engine, 'advanced to the second title without input')
      await p.click('.sfa-skip')
      assert.equal(await p.locator('.sfa-pinned').count(), 0)
      assert.deepEqual(errors, [])
      await p.close()
    }
  } finally {
    await browser.close()
  }
})()
