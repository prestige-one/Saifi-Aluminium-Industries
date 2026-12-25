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
      window.stats = { slow: [], draws: 0, chapters: [], maxGap: 0, nameFirst: false, taglineRising: false }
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
          const end = document.querySelector('.sfa-end')
          const tagline = end.querySelector('.sfa-tagline')
          if (+end.style.opacity > 0.9 && +tagline.style.opacity === 0) stats.nameFirst = true
          if (+tagline.style.opacity > 0 && +tagline.style.opacity < 1 && +end.style.opacity === 1)
            stats.taglineRising = true
          document.querySelectorAll('.sfa-chapter').forEach((e, i) => {
            if (i === 3 && e.style.opacity === '1') {
              stats.readStart ??= performance.now()
              stats.readMs = performance.now() - stats.readStart
            }
            if (+e.style.opacity > 0.9 && !stats.chapters.includes(i)) stats.chapters.push(i)
          })
        }
        requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    })
    await p.goto(url)
    assert.equal(await p.locator('.sfa-stage .sfa-kicker').count(), 1)
    assert.equal(await p.locator('.sfa-stage .sfa-chapter:first-child .sfa-kicker').textContent(), 'Saifi Aluminium Industries')
    assert(await p.locator('.sfa-stage .sfa-chapter:not(:first-child)').evaluateAll(
      (els) => els.every((el) => !el.textContent.includes('Saifi Aluminium Industries')),
    ))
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
    const readMs = await p.evaluate(() => stats.readMs)
    assert(Math.abs(readMs - 5000) < 250, 'Expected 5s of fully visible text, measured ' + readMs + 'ms')
    assert(await p.evaluate(() => stats.nameFirst && stats.taglineRising))
    assert.equal(await p.locator('.sfa-end h2').innerText(), 'Saifi Aluminium Industries')
    assert.equal(await p.locator('.sfa-tagline').innerText(), 'Engineering the Future of Aluminium')
    assert.equal(await p.locator('.sfa-tagline').evaluate((e) => e.style.opacity), '1')
    assert(
      await p.evaluate(
        () =>
          scrollY === 0 &&
          !document.querySelector('.sfa-pinned') &&
          document.querySelector('.sfa-symbol').style.opacity === '1',
      ),
    )
    assert.equal(await p.locator('.sfa-end a').getAttribute('href'), '/aluminium-products')
    assert.equal(await p.evaluate(() => scrollY), 0)
    assert.equal(await p.locator('dialog[open]').count(), 0)
    await p.mouse.wheel(0, -480)
    await p.waitForTimeout(700)
    assert.equal(await p.locator('.sfa-tagline').evaluate((e) => e.style.opacity), '0')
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
