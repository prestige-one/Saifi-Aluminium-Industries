const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const url = process.env.SFA_URL || 'http://127.0.0.1:3187'
;(async () => {
  const browser = await chromium.launch({ channel: 'msedge', args: ['--enable-unsafe-swiftshader'] })
  try {
    const p = await browser.newPage({
      viewport: { width: 1440, height: 900 },
      reducedMotion: 'no-preference',
    })
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    await p.addInitScript(() => {
      window.stats = { slow: [], draws: 0, chapters: [], maxGap: 0 }
      let lastDraw = 0
      window.Worker = class extends Worker {
        constructor(...args) {
          super(...args)
          this.addEventListener('message', (e) => {
            if (e.data !== 'drawn') return
            stats.draws++
            const now = performance.now()
            if (lastDraw) stats.maxGap = Math.max(stats.maxGap, now - lastDraw)
            lastDraw = now
          })
        }
      }
      new PerformanceObserver((list) => {
        for (const e of list.getEntries())
          stats.slow.push([Math.round(e.startTime), Math.round(e.duration)])
      }).observe({ type: 'longtask', buffered: true })
      function tick() {
        if (document.querySelector('.sfa-film[data-engine]')) {
          document.querySelectorAll('.sfa-chapter').forEach((e, i) => {
            if (+e.style.opacity > 0.9 && !stats.chapters.includes(i)) stats.chapters.push(i)
          })
        }
        requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    })
    await p.goto(url)
    await p.waitForSelector('[data-engine=webgl]', { timeout: 10000 })
    await p.waitForSelector('#home[data-mode=end]', { timeout: 39000 })
    console.log(
      await p.evaluate(() => ({
        ...stats,
        engine: document.querySelector('.sfa-film').dataset.engine,
        elapsed: performance.now(),
        paint: performance.getEntriesByType('paint').map((p) => [p.name, p.startTime]),
      })),
    )
    assert.deepEqual(await p.evaluate(() => stats.chapters), [0, 1, 2, 3, 4])
    assert(
      await p.evaluate(
        () =>
          scrollY === 0 &&
          !document.querySelector('.sfa-pinned') &&
          document.querySelector('.sfa-symbol').style.opacity === '1',
      ),
    )
    await p.locator('.sfa-end a[href="#"]').evaluate((el) => el.click())
    assert.equal(await p.evaluate(() => scrollY), 0)
    assert.equal(await p.locator('dialog[open]').count(), 0)
    await p.mouse.wheel(0, -480)
    await p.waitForTimeout(700)
    assert(
      await p.evaluate(
        () =>
          document.documentElement.classList.contains('sfa-pinned') &&
          document.querySelector('.sfa-symbol').style.opacity === '0',
      ),
    )
    await p.click('.sfa-skip')
    await p.click('.sfa-pause')
    await p.waitForTimeout(600)
    await p.click('.sfa-pause')
    const progress = () => p.locator('.sfa-track i').evaluate((e) => e.style.transform)
    const before = await progress()
    await p.waitForTimeout(500)
    assert.equal(await progress(), before)
    await p.click('.sfa-pause')
    await p.waitForTimeout(300)
    assert.notEqual(await progress(), before)
    assert.deepEqual(errors, [])
    console.log('All five scenes, unlock, reverse, skip, replay and pause passed.')
  } finally {
    await browser.close()
  }
})()
