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
      const downloads = new Set()
      p.on('request', (r) => {
        if (r.url().endsWith('.mp4')) downloads.add(new URL(r.url()).pathname)
      })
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
              window.firstPose ??= [data.t, document.querySelector('video').currentTime]
              window.started ??= performance.now()
              const elapsed = (performance.now() - window.started) / 1000
              window.lead = Math.max(window.lead || 0, data.t - window.firstPose[0] - elapsed)
              window.latestTime = data.t
            }
            return post.call(this, data, ...args)
          }
        })
      if (width === 1280)
        await p.route('**/sand.webp', async (route) => {
          await new Promise((resolve) => setTimeout(resolve, 1400))
          await route.continue()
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
        await p.waitForFunction(() => document.querySelector('.sfa-dune-intro').currentTime > 0, null, {
          timeout: 4000,
        })
        const samples = await sky.evaluate(async (img) => {
          await img.decode()
          const opening = img.closest('.sfa-opening')
          const clip = opening.querySelector('video')
          const read = () => [clip.currentTime, clip.getVideoPlaybackQuality().totalVideoFrames]
          const first = read()
          await new Promise((resolve) => setTimeout(resolve, 300))
          return [first, read()]
        })
        assert.equal(await p.locator('#home').getAttribute('data-mode'), 'static')
        assert(samples[1][0] > samples[0][0], 'Dune camera should move before hydration')
        assert(samples[1][1] > samples[0][1], 'New frames should decode before hydration')
        assert.deepEqual([...downloads], [width === 390 ? '/flight-portrait.mp4' : '/flight.mp4'])
        console.log(width, 'clip time and decoded frames over 300ms before hydration', samples)
      } finally {
        release()
      }
      const engine = width === 390 ? 'light' : 'webgl'
      await p.waitForSelector('[data-engine="' + engine + '"]', { timeout: 9000 })
      if (engine === 'webgl') {
        const [pose, clip] = await p.evaluate(() => window.firstPose)
        console.log('3D camera and clip times at handoff', pose, clip)
        assert(pose > 1 && Math.abs(pose - clip) < 0.1, '3D must pick up at the current dune frame')
        assert.equal(await p.locator('.sfa-opening .sfa-film canvas').count(), 1)
        await p.waitForFunction(() => window.latestTime > 0.1, null, { timeout: 4000 })
      }
      await p.waitForFunction(
        () => +document.querySelector('.sfa-chapter:nth-child(2)').style.opacity > 0.9,
        null,
        { timeout: 10000 },
      )
      console.log(width, engine, 'advanced to the second title without input')
      if (engine === 'webgl') {
        assert(await p.locator('video').evaluate((clip) => clip.paused))
        assert(await p.evaluate(() => window.lead < 0.1), 'Camera fast-forwarded after a slow load')
        assert.equal(await p.locator('.sfa-glints-wide').isVisible(), false)
      }
      await p.click('.sfa-skip')
      assert.equal(await p.locator('.sfa-pinned').count(), 0)
      assert.deepEqual(errors, [])
      await p.close()
    }
  } finally {
    await browser.close()
  }
})()
