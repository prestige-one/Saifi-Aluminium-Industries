const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const url = process.env.SFA_URL || 'http://127.0.0.1:3187'
;(async () => {
  const browser = await chromium.launch({ channel: 'msedge', args: ['--enable-unsafe-swiftshader'] })
  const errors = [],
    posts = []
  try {
    for (const width of [1440, 390, 820, 320, 1221, 1920]) {
      const p = await browser.newPage({
        viewport: { width, height: 844 },
        hasTouch: width < 1000,
        reducedMotion: 'reduce',
      })
      p.setDefaultTimeout(5000)
      p.on('pageerror', (e) => errors.push(e.message))
      p.on('request', (r) => {
        if (r.method() !== 'GET') posts.push(r.url())
      })
      p.on('response', (r) => {
        if (r.status() >= 400) errors.push(r.url())
      })
      await p.goto(url)
      assert.deepEqual(
        await p.locator('section[id],footer[id]').evaluateAll((els) => els.map((el) => el.id)),
        [
          'home',
          'about',
          'group',
          'manufacturing',
          'saifi-services',
          'industries',
          'sustainability',
          'contact',
        ],
      )
      assert.equal(await p.locator('a[href^="#sfa-"]').count(), 0)
      await p.evaluate(() => document.fonts.ready)
      await p.waitForTimeout(250)
      assert.equal(await p.locator('canvas').count(), 0)
      assert(
        await p.evaluate(
          () =>
            document.documentElement.scrollWidth <= innerWidth &&
            document.fonts.check('600 16px Archivo'),
        ),
      )
      assert(
        await p
          .locator('h1,h2,h3')
          .evaluateAll((els) =>
            els.every(
              (el) =>
                getComputedStyle(el).fontWeight === '600' &&
                getComputedStyle(el).fontFamily.startsWith('Archivo'),
            ),
          ),
      )
      if (width <= 1220) await p.click('.sfa-menu')
      const nav = p.locator(width <= 1220 ? '.sfa-navigation' : 'header nav')
      assert.equal(await nav.locator('a').count(), 0)
      assert.equal(await nav.locator('span').count(), 5)
      assert(!(await nav.innerText()).toLowerCase().includes('insights'))
      assert(
        await nav
          .locator('span')
          .evaluateAll((els) => els.every((e) => getComputedStyle(e).textTransform === 'uppercase')),
      )
      if (width <= 1220) await p.keyboard.press('Escape')
      assert.equal(await p.locator('footer nav a').count(), 0)
      assert.equal(await p.locator('footer nav span').count(), 8)
      if (width === 390 || width === 1440) {
        const footer = p.locator('footer')
        await footer.scrollIntoViewIfNeeded()
        await footer.screenshot({ path: 'test-results/footer-' + width + '.png' })
        await p.click('footer .sfa-primary')
        const form = p.locator('dialog[open] form')
        await form.waitFor()
        const centerOffset = await form.evaluate((el) => {
          const formRect = el.getBoundingClientRect()
          const submit = el.querySelector('button[type=submit]').getBoundingClientRect()
          return submit.left + submit.width / 2 - (formRect.left + formRect.width / 2)
        })
        assert(Math.abs(centerOffset) < 1, 'Submit Enquiry should be centered at ' + width)
        assert.equal(await form.locator('label').count(), 9)
        assert.equal(await form.locator('[type=file]').count(), 0)
        assert.deepEqual(
          await form
            .locator('label span')
            .evaluateAll((els) => els.map((el) => el.parentNode.innerText.trim())),
          ['First Name *', 'Email *', 'Contact Number *', 'Country *'],
        )
        assert.equal(await form.locator('.sfa-dial img').getAttribute('src'), '/flags/ae.svg')
        assert.equal(await form.locator('.sfa-dial span').textContent(), '+971')
        await form.locator('button[type=submit]').click()
        assert.equal(await form.locator('[aria-invalid=true]').count(), 4)
        assert.equal(posts.length, width === 1440 ? 0 : 1)
        await form.locator('input').first().fill('Preview')
        await form.locator('[type=email]').fill('preview@example.invalid')
        await form.locator('[name=country]').selectOption('AE')
        await form.locator('[type=tel]').fill('123')
        await form.locator('button[type=submit]').click()
        assert.equal(await form.locator('[aria-invalid=true]').count(), 1)
        await form.locator('[type=tel]').fill('0501234567')
        if (width === 390) {
          await form.locator('.sfa-dial').tap()
          const sriLanka = form.locator('[role=option]').filter({ hasText: 'Sri Lanka' })
          await sriLanka.scrollIntoViewIfNeeded()
          await sriLanka.locator('img[src]').waitFor()
          await sriLanka.locator('img').evaluate((img) => img.decode())
          assert.equal(await sriLanka.locator('img').getAttribute('src'), '/flags/lk.svg')
          await sriLanka.tap()
          assert.equal(await form.locator('.sfa-dial span').textContent(), '+94')
          assert.equal(await form.locator('.sfa-dial img').getAttribute('src'), '/flags/lk.svg')
          await form.locator('[type=tel]').fill('0771234567')
        }
        await form.locator('button[type=submit]').click()
        await p.waitForSelector('[role=status]')
        assert(
          await p.locator('[role=status]').evaluate((el) => {
            const r = el.getBoundingClientRect()
            return r.top >= 0 && r.bottom <= innerHeight
          }),
        )
        assert.match(await form.innerText(), /not been sent or saved/)
        await p.screenshot({ path: 'test-results/form-' + width + '.png' })
        await p.keyboard.press('Escape')
        await p.waitForSelector('dialog[open]', { state: 'detached' })
        for (const a of await p.locator('main .sfa-link:disabled, header .sfa-outline:disabled').all()) {
          await a.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
          const y = await p.evaluate(() => scrollY)
          await a.evaluate((el) => el.click())
          assert.equal(await p.evaluate(() => scrollY), y)
          assert.equal(await p.locator('dialog[open]').count(), 0)
          assert(!p.url().includes('#'))
        }
        await p.click('footer .sfa-primary')
        await p.waitForSelector('dialog[open] form')
        await p.click('.sfa-close')
        const s = p.locator('#industries')
        for (const btn of await s.locator('.sfa-index button').all()) {
          await btn.click()
          assert.equal(await btn.getAttribute('aria-pressed'), 'true')
          await s.locator('img').evaluate((img) => img.decode())
        }
      }
      console.log(width, 'OK')
      await p.close()
    }
    assert.deepEqual(errors, [])
    assert.deepEqual(posts, [url + '/api/enquiries', url + '/api/enquiries'])
    if (!require('node:fs').existsSync('app/home-2/page.jsx')) return
    const p = await browser.newPage({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      reducedMotion: 'no-preference',
    })
    await p.addInitScript(() => {
      window.OffscreenCanvas = undefined
    })
    await p.goto(url + '/home-2')
    await p.waitForSelector('[data-engine=light]', { timeout: 3500 })
    await p.waitForTimeout(1100)
    await p.screenshot({ path: 'test-results/light.png' })
    await p.click('.sfa-menu')
    await p.click('.sfa-menu-panel button[aria-label="Close menu"]')
    await p.click('.sfa-skip')
    await p.locator('#industries').evaluate((el) => el.scrollIntoView({ behavior: 'instant' }))
    assert.equal(await p.locator('.sfa-pinned').count(), 0)
    await p.waitForFunction(
      () =>
        Math.abs(
          document.querySelector('#industries').getBoundingClientRect().top -
            document.querySelector('header').getBoundingClientRect().bottom,
        ) < 2,
      null,
      { timeout: 1500 },
    )
    await p.waitForSelector('#industries .sfa-index button:nth-child(2)[aria-pressed=true]', {
      timeout: 5200,
    })
    console.log(
      'Navigation, preview form, disabled links, tabs, reduced motion and lightweight fallback passed.',
    )
  } finally {
    await browser.close()
  }
})()
