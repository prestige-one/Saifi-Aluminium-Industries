const assert = require('node:assert/strict')
const { existsSync } = require('node:fs')
const { chromium } = require('playwright')
const url = process.env.SFA_URL || 'http://127.0.0.1:3187'
;(async () => {
  const browser = await chromium.launch({ channel: 'msedge' })
  try {
    const screens = [
      [1440, 900],
      [390, 844],
      [820, 1180],
      [320, 640],
      [1920, 1080],
      [3840, 2160],
    ]
    for (const [width, height, route = '/'] of [
      ...screens,
      [844, 390],
      [1221, 800],
      ...(existsSync('app/home-7/page.jsx') ? screens.map(([w, h]) => [w, h, '/home-7']) : []),
    ]) {
      const reduced = width === 320
      const page = await browser.newPage({
        viewport: { width, height },
        hasTouch: width < 1000,
        reducedMotion: reduced ? 'reduce' : 'no-preference',
      })
      page.setDefaultTimeout(5000)
      const errors = []
      page.on('pageerror', (e) => errors.push(e.message))
      page.on('response', (r) => {
        if (r.status() >= 400) errors.push(r.url())
      })
      page.on('request', (r) => {
        if (/\.mp4|products-hero\.webp/.test(r.url())) errors.push(r.url())
      })
      await page.goto(url + route)
      await page.evaluate(() => document.fonts.ready)
      await page.locator('#home img').evaluate((img) => img.decode())
      const production = route === '/'
      const hero = production ? 'factory-team' : 'press'
      assert.equal(await page.locator('#home img').getAttribute('src'), '/sfa-' + hero + '-hero.webp')
      if (production) {
        assert.deepEqual(await page.locator('header nav span').allTextContents(), [
          'About Us',
          'Products & Services',
          'Applications',
          'Manufacturing',
          'Sustainability',
        ])
        assert.equal(await page.locator('a:not([href^="#"])').count(), 1)
        assert.equal(await page.locator('main button.sfa-link:disabled').count(), 3)
        assert.equal(await page.locator('header .sfa-outline').getAttribute('href'), '/contact-us')
        const current = await page
          .locator('#home img')
          .evaluate((img) => new URL(img.currentSrc).pathname)
        assert.equal(current, width <= height ? '/sfa-factory-team-portrait.webp' : '/sfa-factory-team-hero.webp')
        assert.equal(await page.locator('#home img').evaluate((img) => img.naturalWidth), width <= height ? 1672 : 3344)
        assert.equal(await page.locator('#home h1').textContent(), 'Engineering the Future of Aluminium')
        assert.doesNotMatch(await page.locator('#home').innerText(), /manufactured in/i)
        const parts = page.locator('#home .sfa-title > *')
        const animations = await parts.evaluateAll((els) =>
          els.map((el) => {
            const style = getComputedStyle(el)
            return [style.animationName, parseFloat(style.animationDelay)]
          }),
        )
        assert.deepEqual(
          animations,
          reduced
            ? Array(4).fill(['none', 0])
            : [0, 0.12, 0.18, 0.24].map((delay) => ['sfa-production-fade', delay]),
        )
        await page.waitForFunction(() =>
          [...document.querySelectorAll('#home .sfa-title > *')].every(
            (el) => !el.getAnimations().length && getComputedStyle(el).opacity === '1',
          ),
        )
        const { vertical, left } = await parts.evaluateAll((els) => {
          const rows = els.map((el) => el.getBoundingClientRect())
          const edge = document.querySelector('.sfa-header-row').getBoundingClientRect().left
          const firstButton = document.querySelector('#home .sfa-primary').getBoundingClientRect()
          return {
            vertical: (rows[0].top + rows.at(-1).bottom - document.documentElement.clientHeight) / 2,
            left: Math.max(...[...rows, firstButton].map((row) => Math.abs(row.left - edge))),
          }
        })
        assert(Math.abs(vertical) < 1, `Hero off vertical centre by ${vertical}px at ${width}×${height}`)
        assert(left < 1, `Hero off left edge by ${left}px at ${width}×${height}`)
        assert.equal(
          await page.locator('#home h1').evaluate((el) => getComputedStyle(el).textAlign),
          'left',
        )
      }
      assert.equal(await page.locator('canvas,video,.sfa-skip,html.sfa-pinned').count(), 0)
      assert.equal(await page.locator('main > section').count(), 6)
      assert.equal(await page.locator('h1').count(), 1)
      assert(
        await page.evaluate(() => {
          const b = (s) => document.querySelector(s).getBoundingClientRect()
          return (
            document.documentElement.scrollWidth <= innerWidth &&
            b('#home small').top >= b('header').bottom &&
            b('#home button').bottom < b('#home').bottom &&
            b('#home button').right <= innerWidth &&
            document.querySelector('#home').getAnimations({ subtree: true }).length === 0
          )
        }),
      )
      await page.screenshot({ path: 'test-results/' + hero + '-home-' + width + '.jpg', quality: 93 })
      if (width === 1440 || width === 390) {
        await page.locator('#home').getByRole('button', { name: 'Get in Touch' }).click()
        await page.waitForSelector('dialog[open] form')
        assert.equal(page.url(), url + route)
        await page.keyboard.press('Escape')
        await page.waitForSelector('dialog[open]', { state: 'detached' })
        await page.mouse.wheel(0, height)
        await page.waitForFunction(() => window.scrollY > 300)
        await page.getByRole('link', { name: 'Back to top' }).click()
        await page.waitForFunction(() => scrollY === 0)
        page.removeAllListeners('request')
        await page.click('#home .sfa-primary')
        if (production) {
          await page.waitForURL(url + '/#saifi-services')
          await page.waitForFunction(
            () => document.querySelector('#saifi-services').getBoundingClientRect().top < 90,
          )
          assert.equal(await page.locator('.sfa-service-grid article').count(), 4)
          const copy = require('../components/content.json')
          assert.equal(await page.locator('#about h2').textContent(), copy.about.heading)
          assert.deepEqual(await page.locator('#about p').allTextContents(), copy.about.paragraphs)
          assert.equal(await page.locator('#about img').getAttribute('src'), '/extrusion-line.webp')
          assert.equal(await page.locator('#group time').textContent(), '1968')
          const inspection = page.locator('#group + #manufacturing')
          assert.equal(await page.locator('#manufacturing + #saifi-services').count(), 1)
          const panel = inspection.locator('img')
          assert.equal(await panel.getAttribute('src'), '/sfa-panel-scan.webp')
          await inspection.scrollIntoViewIfNeeded()
          await panel.evaluate((img) => img.decode())
          assert.equal(
            await inspection.evaluate((el) => getComputedStyle(el).backgroundColor),
            'rgb(255, 255, 255)',
          )
          assert.equal(
            await page.locator('main > section:last-child').getAttribute('id'),
            'sustainability',
          )
          assert.equal(await page.locator('#sustainability h2').textContent(), copy.values.heading)
          assert.equal(await page.locator('footer h2').textContent(), copy.contact.title)
          const visionHeight = (await inspection.boundingBox()).height
          await page.getByRole('button', { name: 'Our Mission' }).click()
          assert.match(await page.locator('#sfa-goal-description').innerText(), /To help builders/)
          assert.equal((await inspection.boundingBox()).height, visionHeight)
          await page.getByRole('button', { name: 'Our Vision' }).click()
          assert.equal(await page.locator('#sfa-goal-description').innerText(), copy.manufacturing.intro)
          for (const tab of await page.locator('#industries .sfa-index button').all()) {
            await tab.click()
            assert.equal(await tab.getAttribute('aria-pressed'), 'true')
            await page.locator('#industries img').evaluate((img) => img.decode())
          }
          assert.equal(
            await page.locator('#industries img').getAttribute('src'),
            '/sfa-office-interiors.webp',
          )
          assert.match(
            await page
              .locator('.sfa-final')
              .evaluate((el) => getComputedStyle(el, '::before').backgroundImage),
            /sky.webp/,
          )
          await page.locator('footer .sfa-final button').click()
          await page.waitForSelector('dialog[open] form')
          await page.keyboard.press('Escape')
        } else {
          await page.waitForURL(url + '/aluminium-products')
          await page.locator('#top img').evaluate((img) => img.decode())
          assert.equal(await page.locator('#top img').getAttribute('src'), '/products-hero.webp')
        }
      }
      assert.deepEqual(errors, [])
      console.log(route, width, 'OK')
      await page.close()
    }
  } finally {
    await browser.close()
  }
})()
