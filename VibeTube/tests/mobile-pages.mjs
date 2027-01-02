import assert from 'node:assert/strict'

// Direct visits also cover pages opened without previously loading Home's styles.
export async function pages(browser, origin, signIn, id, widths) {
  const p = await browser.newPage({
    viewport: { width: 320, height: 844 },
    hasTouch: true,
    reducedMotion: 'reduce',
  })
  const errors = []
  p.on('pageerror', (err) => errors.push(err.message))
  p.setDefaultTimeout(20000)
  const shot = async (name) => {
    if (process.env.SHOTS)
      await p.screenshot({
        path: process.env.SHOTS + '/' + browser.browserType().name() + '-' + name + '.png',
      })
  }
  for (const [name, path, selector] of [
    ['login', 'login', '.auth-card'],
    ['register', 'register', '.auth-card'],
    ['demo', 'demo', '.clips button'],
    ['search', 'search?q=Орбита', '.search-video-card:not(.search-skeleton)'],
    ['profile', 'channel/' + id, '.profile-video-grid .thumbnail-wrapper'],
    ['channel', 'channel/00000000-0000-4000-8000-000000000002', '.profile-header .sub-btn'],
    ['upload', 'upload', '.upload-card'],
    ['admin', 'admin', '.admin-user-card'],
    ['watch', 'video/1', '.watch-player-wrapper'],
  ]) {
    if (name === 'search') await signIn(p, true)
    await p.goto(origin + '/' + path)
    await p.locator(selector).first().waitFor()
    if (name === 'admin') {
      await p.locator(selector).first().tap()
      await p.locator('.admin-video-card').first().waitFor()
    }
    if (name === 'watch') await p.locator('video').evaluate((v) => v.pause())
    await p.evaluate(() => document.fonts.ready)
    for (const width of widths) {
      await p.setViewportSize({ width, height: 844 })
      if ([320, 768, 1024].includes(width)) await p.waitForTimeout(450)
      await p.evaluate(
        () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
      )
      const bad = await p.evaluate(() => {
        const result = []
        if (document.documentElement.scrollWidth > innerWidth) result.push('page')
        for (const e of document.querySelectorAll(
          '.auth-card,.admin-video-card,.admin-search,.upload-card,.step-label,.profile-header,.profile-video-grid .thumbnail-wrapper,.search-thumb-wrapper,.search-video-info,.action-pill,.sub-btn,.yt-controls-right,.video-player-root,.mobile-search-toggle-btn',
        )) {
          const box = e.getBoundingClientRect()
          if (box.width && (box.x < -1 || box.right > innerWidth + 1)) result.push(e.className)
        }
        return result
      })
      assert.deepEqual(bad, [], name + ' ' + width + ' ' + bad.join(','))
      if ([320, 390, 768].includes(width)) await shot(name + width)
    }
    console.log(browser.browserType().name(), name, 'checked', widths.length, 'widths')
    await p.setViewportSize({ width: 320, height: 640 })
    await p.waitForTimeout(450)
    if (name === 'watch') {
      await p.locator('.yt-settings-container button').first().tap()
      await p.locator('.speed-item').last().tap()
      assert.ok(await p.locator('video').evaluate((v) => v.playbackRate > 1))
      await p.locator('.comments-mobile-teaser').tap()
      await p.locator('.comment-textarea').first().fill('Test')
      await p.locator('.modal-close-btn').tap()
    }
    if (name === 'profile') {
      await p.locator('.menu-burger-btn').tap()
      await p.locator('.side-bar a[href="/admin"]').waitFor()
      await p.locator('.menu-burger-btn').tap()
    }
    if (name === 'upload') {
      await p.locator('.pu-input').fill('Motion')
      await p.locator('.pu-textarea').fill('Test')
      await p.locator('.gs-trigger').tap()
      await p.locator('.gs-option').first().tap()
      await p.locator('.pu-input').tap()
      await p.getByText('Далее').tap()
      await p.locator('input[accept="image/*"]').setInputFiles('public/demo/spiral.jpg')
      await p.getByText('Далее').tap()
      await p.locator('input[accept="video/*"]').waitFor({ state: 'attached' })
      await p.getByText('Назад').tap()
    }
  }
  assert.deepEqual(errors, [])
  await p.close()
}
