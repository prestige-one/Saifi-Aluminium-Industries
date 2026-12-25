const assert = require('node:assert/strict')

async function checkMainMenu(menu) {
  assert.deepEqual(
    await menu.locator('a').evaluateAll((links) => links.map((a) => a.getAttribute('href'))),
    ['/about-us', '/aluminium-products'],
  )
  assert.deepEqual(await menu.locator('span').allTextContents(), [
    'Industries',
    'Manufacturing',
    'Sustainability',
  ])
}

async function checkNativeWheel(page, delta = 110) {
  const start = await page.evaluate(() => scrollY)
  await page.mouse.wheel(0, delta)
  await page.waitForFunction((y) => scrollY !== y, start, { timeout: 2500 })
  // Wait past the former 850ms snap so a tween through the target cannot pass.
  await page.waitForTimeout(950)
  assert.equal(await page.evaluate(() => scrollY), start + delta)
}

module.exports = { checkMainMenu, checkNativeWheel }
