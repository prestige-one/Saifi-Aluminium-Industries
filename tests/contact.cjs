const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const { checkMainMenu } = require('./navigation.cjs')
const base = process.env.SFA_URL || 'http://127.0.0.1:3187'
;(async () => {
  const browser = await chromium.launch({ channel: 'msedge' })
  try {
    const errors = []
    for (const width of [1440, 390, 820, 320, 1024]) {
      const reduced = width !== 1440 && width !== 390
      const p = await browser.newPage({
        viewport: { width, height: 844 },
        hasTouch: width <= 900,
        reducedMotion: reduced ? 'reduce' : 'no-preference',
      })
      const posts = []
      p.setDefaultTimeout(8000)
      p.on('pageerror', (e) => errors.push(e.message))
      p.on('request', (r) => {
        if (r.method() === 'POST') posts.push(r.url())
      })
      p.on('response', (r) => {
        if (r.status() >= 400) errors.push(r.url())
      })
      await p.goto(base + '/sustainability')
      await p.locator('footer nav a[href="/contact-us"]').click()
      await p.waitForURL(base + '/contact-us')
      await p.evaluate(() => document.fonts.ready)
      await p.locator('img.sfa-inner-shot').evaluate((el) => el.decode())
      await checkMainMenu(p.locator(width <= 1220 ? '.sfa-navigation' : 'header nav'))
      assert.equal(await p.locator('footer nav [aria-current=page]').textContent(), 'Contact Us')
      assert.equal(await p.locator('footer .sfa-final,canvas,video').count(), 0)
      assert.equal(await p.locator('h1').textContent(), 'Let’s Shape the Future Together')
      assert.equal(
        await p.locator('.sfa-office-id p').textContent(),
        'Engineering the Future of Aluminium',
      )
      assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), width)
      const form = p.locator('main form')
      assert.equal(await form.locator('label').count(), 9)
      assert.equal(await form.locator('[type=file]').count(), 0)
      assert.deepEqual(await form.locator(':required').evaluateAll((els) => els.map((el) => el.name)), [
        'firstName',
        'email',
        'phone',
        'country',
      ])
      if (width <= 360) {
        assert(await p.locator('header .sfa-outline').isHidden())
        await form.scrollIntoViewIfNeeded()
      } else {
        await p.click('header .sfa-outline')
        await p.waitForFunction(
          () => document.activeElement?.id === 'sfa-contact-enquiry' && scrollY > 0,
        )
      }
      assert.equal(await p.locator('dialog[open]').count(), 0)
      assert.equal(p.url(), base + '/contact-us')
      const submit = form.locator('button[type=submit]')
      const rect = await form.boundingBox(),
        btn = await submit.boundingBox()
      assert(Math.abs(rect.x + rect.width / 2 - btn.x - btn.width / 2) < 1)
      await submit.click()
      await p.waitForFunction(() => document.activeElement?.name === 'firstName')
      assert.equal(await form.locator('[aria-invalid=true]').count(), 4)
      assert.equal(posts.length, 0)
      await form.locator('[name=firstName]').fill('Preview')
      await form.locator('[name=email]').fill('preview@example.invalid')
      await form.locator('[name=country]').selectOption('AE')
      await form.locator('[name=phone]').fill('123')
      await submit.click()
      assert.equal(await form.locator('[aria-invalid=true]').count(), 1)
      const dial = form.locator('.sfa-dial')
      assert.equal(await dial.locator('img').getAttribute('src'), '/flags/ae.svg')
      await dial.click()
      const list = await form.locator('[role=listbox]').boundingBox()
      assert(list.x >= 0 && list.x + list.width <= width)
      await p.keyboard.press('Escape')
      if (width === 390 || width === 320) {
        await dial.tap()
        const country = form.locator('[role=option]').filter({ hasText: 'Sri Lanka' })
        await country.scrollIntoViewIfNeeded()
        await country.locator('img[src]').waitFor()
        await country.tap()
        assert.equal(await dial.locator('img').getAttribute('src'), '/flags/lk.svg')
        await form.locator('[name=phone]').fill('0771234567')
      } else await form.locator('[name=phone]').fill('0501234567')
      await submit.click()
      await form.locator('[role=status]').waitFor()
      assert.match(await form.innerText(), /not been sent or saved/)
      assert.equal(await form.locator('[name=firstName]').inputValue(), 'Preview')
      await form.locator('[name=company]').fill('Example')
      await submit.waitFor()
      assert.equal(await form.locator('[role=status]').count(), 0)
      assert.deepEqual(posts, [base + '/api/enquiries'])
      assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), width)
      await p.locator('footer .sfa-foot').scrollIntoViewIfNeeded()
      await p.click('.sfa-back-top')
      await p.waitForFunction(() => scrollY === 0)
      await p.close()
      console.log('Contact Us', width, 'OK')
    }
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
  }
})()
