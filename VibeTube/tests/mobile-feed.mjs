import { pages } from './mobile-pages.mjs'
import { chromium, webkit, devices } from 'playwright'
import assert from 'node:assert/strict'
import { createServer } from 'vite'

const widths = [320, 360, 375, 390, 393, 402, 430, 440, 768, 1024, 1440]
process.env.VITE_SUPABASE_URL = 'http://127.0.0.1:54321'
process.env.VITE_SUPABASE_ANON_KEY = 'local-placeholder'
const server = await createServer({ server: { host: '127.0.0.1', port: 5182 } })
await server.listen()
const origin = server.resolvedUrls.local[0].slice(0, -1)
const output = process.env.SHOTS

// Exercise the application's signed-in routes without using real member data.
const user = {
  id: '00000000-0000-4000-8000-000000000001',
  role: 'authenticated',
  user_metadata: { username: 'studio' },
}
const genres = [
  'Музыка',
  'Анимация',
  'Технологии',
  'Путешествия',
  'Образование',
  'Спорт',
  'Игры',
  'Кино',
].map((name, i) => ({ name, id: String(i + 1) }))
const videos = ['spiral', 'circular', 'square'].map((name, i) => ({
  id: String(i + 1),
  author_id: user.id,
  author_username: ['Studio Motion', 'NorthernLightsStudio', 'ColourLab'][i],
  title: [
    'Орбита — как сделать плавную анимацию в цвете и свете',
    'Северное сияние в движении',
    'Солнечная призма',
  ][i],
  thumbnail_url: '/demo/' + name + '.jpg',
  video_url: '/demo/' + name + '.webm',
  views: [1245, 82, 1234567][i],
  duration: '0:08',
  created_at: new Date(Date.now() - 86400000 * (i + 1)).toISOString(),
  genre_names: [genres[i].name, 'Графика'],
}))

async function signIn(p, admin = false) {
  await p.route('http://127.0.0.1:54321/**', (route) => {
    const url = new URL(route.request().url())
    const table = url.pathname.split('/').pop()
    const profile = {
      id: user.id,
      username: 'StudioMotion',
      avatar_url: null,
      role: admin ? 'admin' : 'user',
    }
    const clips = videos.map((v) => ({
      ...v,
      author_id: '00000000-0000-4000-8000-000000000002',
      profiles: profile,
      description: 'Описание ролика',
      video_genres: [],
    }))
    const result = {
      token: {
        user,
        access_token: 'test-session',
        refresh_token: 'example',
        expires_in: 3600,
        token_type: 'bearer',
      },
      profiles: url.searchParams.get('select')?.includes('role') ? profile : [profile],
      user,
      genres,
      watch_history: [{ video_id: '1' }, { video_id: '2' }],
      likes: url.searchParams.get('select') === 'video_id' ? [{ video_id: '3' }] : [],
      videos: url.searchParams.get('id')?.startsWith('eq.') ? clips.slice(0, 1) : clips,
      video_search_view: url.searchParams.has('genre_ids') ? videos.slice(0, 1) : videos,
    }
    return route.fulfill({ json: result[table] ?? [] })
  })
  await p.goto(origin + '/login')
  await p.locator('[type=email]').fill('example@example.com')
  await p.locator('[type=password]').fill('local-example')
  await p.locator('[type=submit]').click()
  await p.waitForURL(origin + '/')
  await p.locator('.thumbnail-wrapper').first().waitFor()
  await p.locator('.genre-chip').nth(1).waitFor()
  await p.evaluate(() => document.fonts.ready)
  await p.waitForTimeout(1000)
}

try {
  for (const engine of [chromium, webkit]) {
    const browser = await engine.launch(
      engine === chromium && process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {},
    )
    try {
      await pages(browser, origin, signIn, user.id, widths)
      const p = await browser.newPage({
        viewport: { width: 390, height: 844 },
        hasTouch: true,
        reducedMotion: 'reduce',
      })
      p.setDefaultTimeout(15000)
      await p.addInitScript(() => {
        Math.random = () => 0.99
      })
      await signIn(p)
      for (const width of widths) {
        await p.setViewportSize({ width, height: width > 500 ? 960 : 844 })
        await p.waitForTimeout(400)
        const metrics = await p.evaluate(() => {
          const rect = (el) => el.getBoundingClientRect()
          const boxes = [...document.querySelectorAll('.thumbnail-wrapper')].map(rect)
          return {
            overflow: Math.max(0, document.documentElement.scrollWidth - innerWidth),
            columns: boxes.filter((b) => b.y === boxes[0].y).length,
            thumb: Math.round(boxes[0].width),
            bounds: boxes.every(
              (b) => b.x >= 0 && b.right <= innerWidth + 0.5 && Math.abs((b.width * 9) / 16 - b.height) < 1,
            ),
          }
        })
        console.log(engine.name(), width, JSON.stringify(metrics))
        if (output) await p.screenshot({ path: output + '/' + engine.name() + '-' + width + '.png' })
        assert.equal(metrics.overflow, 0)
        assert.ok(metrics.bounds)
        assert.equal(metrics.columns, width < 600 ? 1 : 2)
      }
      for (const width of [320, 390, 560, 768]) {
        await p.setViewportSize({ width, height: 844 })
        await p.waitForTimeout(400)
        await p.locator('.menu-burger-btn').tap()
        await p.locator('.side-bar .nav-item[href="/"]').tap()
        await p.locator('.side-bar').waitFor({ state: 'hidden' })
        if (width < 600) {
          await p.locator('.mobile-search-toggle-btn').tap()
          await p.locator('.mobile-search-overlay .search-input').fill('Орбита')
          await p.locator('.search-back-inside-btn').tap()
        } else {
          const logo = await p.locator('.logo-link').boundingBox()
          const search = await p.locator('.search-form').first().boundingBox()
          assert.ok(logo.x + logo.width <= search.x)
        }
        await p.locator('.genre-chip').nth(1).tap()
        await p.waitForFunction(() => document.querySelectorAll('.thumbnail-wrapper').length === 1)
        await p.locator('.genre-chip').first().tap()
        await p.waitForFunction(() => document.querySelectorAll('.thumbnail-wrapper').length === 3)
        await p.locator('.ai-chat-toggle-container').tap()
        await p.locator('.ai-close-btn').tap()
        console.log(engine.name(), width, 'touch passed')
      }
      if (engine === webkit) {
        const phone = await browser.newPage({ ...devices['iPhone 13'], reducedMotion: 'reduce' })
        await signIn(phone)
        await phone.reload()
        await phone.locator('.thumbnail-wrapper').first().waitFor()
        assert.ok(await phone.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
        await phone.locator('.menu-burger-btn').tap()
        await phone.locator('.side-bar .nav-item[href="/"]').tap()
        await phone.locator('.mobile-search-toggle-btn').tap()
        await phone.locator('.search-back-inside-btn').tap()
        console.log('iPhone 13 session reload and touch passed')
      }
    } finally {
      await browser.close()
    }
  }
} finally {
  await server.close()
}
