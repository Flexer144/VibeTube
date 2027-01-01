// Integration check for the disposable local stack only. Never read a hosted URL.
import { execFileSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import assert from 'node:assert/strict'
import { createClient } from '@supabase/supabase-js'

const config = execFileSync('node_modules/.bin/supabase',
  ['status', '--workdir', '.local-stack', '-o', 'env'], {encoding: 'utf8'})
const key = config.match(/^ANON_KEY="?([^"\s]+)"?$/m)?.[1]
assert.ok(key, 'Local anon key unavailable')
const db = createClient('http://127.0.0.1:54321', key, {
  auth: { persistSession: false, autoRefreshToken: false }
})
const unwrap = ({data, error}) => {
  if (error) throw new Error(error.message)
  return data
}
const username = 'local_' + randomUUID().slice(0,8)
const {user,session} = unwrap(await db.auth.signUp({
  email: username + '@example.com', password: randomUUID(), options: {data: {username}}
}))
assert.ok(session)
assert.equal(unwrap(await db.from('profiles').select('username').eq('id',user.id).single()).username,username)
const [genre] = unwrap(await db.from('genres').select('id').limit(1))
assert.ok(genre)
const {id} = unwrap(await db.from('videos').insert({
  title: 'Local test', author_id: user.id, video_url: 'https://example.invalid/local.mp4'
}).select('id').single())
unwrap(await db.from('video_genres').insert({video_id: id, genre_id: genre.id}))
unwrap(await db.rpc('increment_views',{video_id:id}))
const item = unwrap(await db.from('video_search_view').select('id,views,author_username')
  .eq('id',id).ilike('title','%local%').contains('genre_ids',[genre.id]).single())
assert.equal(item.views,1)
assert.equal(item.author_username,username)
unwrap(await db.from('videos').delete().eq('id',id).select('id').single())
assert.equal(unwrap(await db.from('videos').select('id').eq('id',id)).length,0)
await db.auth.signOut()
console.log('Local Auth, profiles, publishing, genres, search, views and deletion passed.')
