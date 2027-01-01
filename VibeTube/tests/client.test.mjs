import { test } from 'node:test'
import assert from 'node:assert/strict'
import { escapeLike, quoteFilterValue } from '../src/shared/lib/escapeLike.ts'
import { pluralize } from '../src/shared/lib/pluralize.ts'
import { timeAgo } from '../src/shared/utils/timeAgo.ts'
import { mediaPath } from '../src/shared/lib/mediaPath.ts'
import { getHomeFeedCache, setHomeFeedCache, invalidateHomeFeed } from '../src/pages/Home/homeFeedCache.ts'

test('search preserves literal percent, underscore, slash and punctuation', () => {
  assert.equal(escapeLike('50%_a\\b'), '50\\%\\_a\\\\b')
  assert.equal(quoteFilterValue('a,"(b)"'), '"a,\\"(b)\\""')
})
test('feed cache is scoped by viewer and genre, expires and invalidates', t => {
  t.mock.timers.enable({ apis: ['Date'], now: 0 })
  const feed = [{ id: 'example' }]
  setHomeFeedCache('viewer_music', feed)
  assert.equal(getHomeFeedCache('other_music'), null)
  assert.equal(getHomeFeedCache('viewer_sports'), null)
  assert.deepEqual(getHomeFeedCache('viewer_music'), feed)
  t.mock.timers.tick(120001)
  assert.equal(getHomeFeedCache('viewer_music'), null)
  setHomeFeedCache('viewer_music', feed)
  invalidateHomeFeed()
  assert.equal(getHomeFeedCache('viewer_music'), null)
})
test('relative dates respect negative offsets, UTC, future and invalid dates', t => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.parse('2026-03-01T10:00:00Z') })
  assert.equal(timeAgo('2026-03-01T04:00:00-05:00'), '1 ч назад')
  assert.equal(timeAgo('2026-03-01T09:00:00'), '1 ч назад')
  assert.equal(timeAgo('2026-03-01T11:00:00Z'), 'только что')
  assert.equal(timeAgo('invalid'), '')
})
test('Russian counts handle teens and compound numbers', () => {
  assert.deepEqual([0,1,2,11,14,21,32].map(n => pluralize(n,['one','few','many'])),
    ['many','one','few','many','many','one','few'])
})
test('storage cleanup accepts only the configured project and bucket', () => {
  const root = 'https://storage.example'
  const prefix = root + '/storage/v1/object/public/videos/'
  const path = url => mediaPath(url,'videos',root)
  assert.equal(path(prefix+'user/a%20b.mp4?v=1'), 'user/a b.mp4')
  for (const url of [null, prefix, prefix+'%ZZ', prefix+'x%2Fy', root+'/videos/a',
    prefix.replace('videos','avatar')+'a', prefix.replace('storage.example','other.example')+'a']) {
    assert.equal(path(url), null)
  }
})
