import { chromium } from 'playwright'
import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
const origin = 'http://127.0.0.1:5173'
const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
const page = async () => {
  const p = await browser.newPage({reducedMotion:'reduce', viewport:{width:1440,height:940}})
  p.setDefaultTimeout(15000)
  p.on('pageerror', e=>console.error(e.message))
  return p
}
async function demo() {
  const p = await page()
  const outside = []
  p.on('request', r=>{if(new URL(r.url()).origin!==origin) outside.push(r.resourceType())})
  await p.goto(origin+'/demo')
  await p.getByRole('searchbox').fill('орби')
  await p.getByText('Орбита').click()
  await p.locator('video').evaluate(v=>v.play())
  await p.waitForFunction(()=>document.querySelector('video')?.currentTime>0.1)
  await p.getByText('Нравится').click()
  await p.getByText('Подписаться').click()
  assert.equal(await p.locator('[aria-pressed=true]').count(),2)
  await p.getByLabel('Комментарий').fill('Local note')
  await p.getByLabel('Отправить').click()
  await p.getByText('Local note').waitFor()
  await p.reload()
  await p.getByText('Орбита').click()
  assert.equal(await p.getByText('Local note').count(),0)
  assert.equal(await p.locator('[aria-pressed=true]').count(),0)
  assert.deepEqual(outside,[])
  await p.close()
  console.log('Offline demo, playback, search, reactions, comment and reset passed')
}
async function signup() {
  const p = await page()
  const username = 'test_'+randomUUID().slice(0,8)
  const password = 'Test'+randomUUID().slice(0,15)
  await p.goto(origin+'/register')
  for(const [name,value] of Object.entries({'Имя пользователя':username, Email:username+'@example.com','Пароль':password,'Повторите пароль':password}))
    await p.getByPlaceholder(name,{exact:true}).fill(value)
  await p.locator('[type=submit]').click()
  await p.waitForURL(origin+'/')
  return {p,password,username}
}
async function upload(author) {
  await author.goto(origin+'/upload')
  await author.locator('.pu-input').fill('Motion study')
  await author.locator('.pu-textarea').fill('Synthetic clip')
  await author.locator('.gs-trigger').click()
  await author.locator('.gs-option').first().click()
  await author.locator('.pu-input').click()
  await author.getByText('Далее').click()
  await author.locator('input[accept="image/*"]').setInputFiles('public/demo/spiral.jpg')
  await author.getByText('Далее').click()
  await author.locator('input[accept="video/*"]').setInputFiles('public/demo/spiral.webm')
  await author.getByText('Опубликовать',{exact:true}).click()
  await author.locator('.success-title').waitFor()
  console.log('Signup and binary upload passed')
}
async function flows() {
  const {p:author,password,username:creator} = await signup()
  await upload(author)
  const {p,username} = await signup()
  const preview = p.locator('.home-page .thumbnail-wrapper').first()
  await preview.waitFor()
  for (const width of [320, 390]) {
    await p.setViewportSize({width, height:844})
    await p.locator('.side-bar').waitFor({state:'hidden'})
    await p.waitForFunction(() => document.querySelector('.home-page .thumbnail-wrapper')?.getBoundingClientRect().width >= innerWidth - 40)
    const box = await preview.boundingBox()
    assert.ok(box.width >= width - 40 && box.x >= 0 && box.x + box.width <= width)
    assert.ok(Math.abs(box.width * 9/16 - box.height) < 1)
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  }
  await p.setViewportSize({width:1440, height:940})
  await p.locator('.search-input').first().fill('Motion')
  await p.locator('.search-input').first().press('Enter')
  await p.locator('.search-card-link').first().click()
  await p.waitForURL('**/video/*')
  await p.locator('video').first().evaluate(v=>{v.muted=true;return v.play()})
  await p.waitForFunction(()=>document.querySelector('video')?.currentTime>0.1)
  for(const selector of ['.like-btn','.sub-btn']) {
    await p.locator(selector).first().click()
    await p.locator(selector+'[aria-pressed=true]').first().waitFor()
  }
  await p.locator('.comment-textarea').first().fill('Great motion')
  await p.locator('.comment-submit-btn').first().click()
  await p.locator('.comments-list-container').getByText('Great motion').first().waitFor()
  await p.reload()
  await p.locator('.sub-btn[aria-pressed=true]').waitFor()
  await p.locator('.like-btn[aria-pressed=true]').first().waitFor()
  await p.locator('.comments-list-container').getByText('Great motion').first().waitFor()
  console.log('Search, playback, persisted likes, subscriptions and comments passed')
  await author.goto(p.url())
  await author.locator('.author-details').click()
  await author.locator('.delete-video-btn-overlay').first().click({force:true})
  await author.locator('input[type=password]').fill(password)
  await author.locator('.modal-btn.delete').click()
  await author.locator('.delete-video-btn-overlay').waitFor({state:'detached'})
  console.log('Author removal passed')

  // Only the disposable container started by local/start.sh is addressed.
  const sql = query => execFileSync('docker', ['exec','supabase_db_vibetube-local',
    'psql','-U','postgres','-d','postgres','-v','ON_ERROR_STOP=1','-Atc',query],
    {encoding:'utf8'}).trim()
  await p.goto(origin+'/admin')
  await p.getByText('У вас нет прав доступа к этой странице').waitFor()
  await upload(author)
  assert.match(username,/^test_[0-9a-f]{8}$/)
  assert.match(creator,/^test_[0-9a-f]{8}$/)
  assert.equal(sql(`update public.profiles set role='admin' where username='${username}'`),'UPDATE 1')
  await p.reload()
  await p.locator('.admin-search input').fill(creator)
  await p.locator('.admin-user-card').filter({hasText:creator}).click()
  const card = p.locator('.admin-video-card').filter({hasText:'Motion study'})
  await card.hover()
  p.once('dialog', dialog=>dialog.dismiss())
  await card.locator('.delete-video-btn').click()
  await card.waitFor()
  p.once('dialog', dialog=>dialog.accept())
  await card.locator('.delete-video-btn').click()
  await card.waitFor({state:'detached'})
  assert.equal(sql(`select count(*) from public.notifications n join public.profiles p on n.user_id=p.id where p.username='${creator}' and n.message like '%Motion study%'`),'1')
  assert.equal(sql(`select count(*) from public.videos where title='Motion study'`),'0')
  console.log('Admin route, user search, cancellation, moderation and notification passed')
}
try {
  await demo()
  if(process.argv.includes('--stack')) await flows()
} finally { await browser.close() }
