import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { PGlite } from '@electric-sql/pglite'

// Minimal Supabase interfaces for PostgreSQL tests. No network or hosted credentials.
test('local baseline and migrations', async t => {
  const db = new PGlite()
  t.after(() => db.close())
  await db.exec(`
    create role anon;
    create role authenticated;
    create role service_role bypassrls;
    create schema auth;
    grant usage on schema auth to anon,authenticated;
    create table auth.users(id uuid primary key, email text, raw_user_meta_data jsonb);
    create function auth.uid() returns uuid language sql as
      $$ select current_setting('test.uid',true)::uuid $$;
    create schema storage;
    create table storage.objects(bucket_id text, name text, owner_id text);
    create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
    create function storage.foldername(text) returns text[] language sql as
      $$ select string_to_array($1,'/') $$;
    create publication supabase_realtime;
  `)
  const dir = 'supabase/migrations/'
  for (const file of ['local/baseline.sql', ...readdirSync(dir).filter(f => f.endsWith('.sql')).sort().map(f => dir+f), "local/pending/20261026120000_reserve_ai_request.sql", "local/grants.sql"]) {
    await db.exec(readFileSync(file,'utf8'))
  }
  const viewer = '00000000-0000-4000-8000-000000000001'
  const other = '00000000-0000-4000-8000-000000000002'
  const scalar = async sql => Object.values((await db.query(sql)).rows[0])[0]
  await db.exec(`
    insert into auth.users(id,raw_user_meta_data) values
      ('${viewer}','{"username":"Example"}'), ('${other}','{"username":"example"}');
    set test.uid = '${viewer}';
    set role authenticated;
  `)
  await t.test('signup handles duplicate names and protects roles', async () => {
    assert.equal(await scalar('select count(distinct lower(username)) from profiles'), 2)
    await assert.rejects(db.exec("update profiles set role='admin'"), /permission denied/)
    assert.equal(await scalar('select public.is_admin()'), false)
  })
  await t.test('publish, browse, increment views, isolate history and delete as author', async () => {
    await db.exec(`insert into videos(author_id,title,video_url) values ('${viewer}','Sample','local');
      select increment_views(id) from videos;
      insert into watch_history(user_id,video_id) select auth.uid(),id from videos;
      set test.uid = '${other}';
      delete from videos;`)
    assert.equal(await scalar('select views from video_search_view'), 1)
    assert.equal(await scalar('select count(*) from watch_history'), 0)
    await db.exec(`set test.uid = '${viewer}'; delete from videos`)
    assert.equal(await scalar('select count(*) from videos'), 0)
  })
  await t.test('only service role reserves assistant requests, independently per account', async () => {
    const reserve = id => scalar(`select reserve_ai_request('${id}')`)
    await assert.rejects(reserve(viewer), /permission denied/)
    await db.exec('set role service_role')
    for (let i=0; i<5; i++) assert.equal(await reserve(viewer), 'ok')
    assert.equal(await reserve(viewer), 'minute')
    assert.equal(await reserve(other), 'ok')
    await db.exec(`insert into ai_requests(user_id,created_at)
      select '${other}',now()-interval '2 hours' from generate_series(1,99)`)
    assert.equal(await reserve(other), 'day')
  })
})
