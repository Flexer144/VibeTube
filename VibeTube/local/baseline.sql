-- Empty local Supabase instances ONLY. Reconstructed from the client contract.
-- Intentionally outside production migrations.
create table public.profiles (
  id uuid primary key, username text not null, avatar_url text,
  role text not null default 'user' check (role in ('user','admin')),
  created_at timestamptz default now()
);
create table public.videos (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null constraint videos_author_id_fk references public.profiles on delete cascade,
  title text not null check (length(trim(title)) > 0), description text, duration text,
  video_url text not null, thumbnail_url text, views bigint not null default 0,
  created_at timestamptz default now()
);
create table public.genres (id uuid primary key default gen_random_uuid(), name text unique not null);
insert into public.genres(name) values ('Музыка'), ('Технологии'), ('Спорт'), ('Образование');
create table public.video_genres (
  id uuid primary key default gen_random_uuid(),
  video_id uuid not null references public.videos on delete cascade,
  genre_id uuid not null references public.genres on delete cascade, unique(video_id, genre_id)
);
create table public.comments (
  id uuid primary key default gen_random_uuid(), created_at timestamptz default now(),
  video_id uuid not null references public.videos on delete cascade,
  user_id uuid not null constraint comments_user_fk references public.profiles on delete cascade,
  parent_id uuid references public.comments on delete cascade, text text not null check (length(trim(text)) > 0)
);
create table public.likes (
  id uuid primary key default gen_random_uuid(), created_at timestamptz default now(),
  user_id uuid not null references public.profiles on delete cascade,
  video_id uuid not null references public.videos on delete cascade, unique(user_id,video_id)
);
create table public.comment_likes (
  id uuid primary key default gen_random_uuid(), created_at timestamptz default now(),
  user_id uuid not null references public.profiles on delete cascade,
  comment_id uuid not null references public.comments on delete cascade, unique(user_id,comment_id)
);
create table public.subscriptions (
  id uuid primary key default gen_random_uuid(), created_at timestamptz default now(),
  subscriber_id uuid not null references public.profiles on delete cascade,
  channel_id uuid not null references public.profiles on delete cascade,
  unique(subscriber_id, channel_id), check (subscriber_id <> channel_id)
);
create table public.watch_history (
  id uuid primary key default gen_random_uuid(), viewed_at timestamptz not null default now(),
  user_id uuid not null references public.profiles on delete cascade,
  video_id uuid not null references public.videos on delete cascade, unique(user_id,video_id)
);
create view public.video_search_view with (security_invoker = true) as
select v.*, p.username author_username, p.avatar_url author_avatar,
  array_agg(g.id) filter (where g.id is not null) genre_ids,
  array_agg(g.name) filter (where g.id is not null) genre_names,
  string_agg(g.name, ' ') search_genres_string,
  to_tsvector('simple', v.title) fts_column
from public.videos v join public.profiles p on v.author_id = p.id
left join public.video_genres vg on v.id = vg.video_id
left join public.genres g on g.id = vg.genre_id
group by v.id, p.id;

do $$
declare t text;
begin
  foreach t in array array['profiles','videos','genres','video_genres','comments','likes','comment_likes','subscriptions','watch_history'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select on public.%I to authenticated', t);
    if t <> 'watch_history' then
      execute format('create policy browse on public.%I for select to authenticated using (true)', t);
    end if;
    if t in ('comments','likes','comment_likes','watch_history') then
      execute format('grant insert,delete on public.%I to authenticated', t);
      execute format('create policy own on public.%I for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid())', t);
    end if;
  end loop;
end $$;
grant select(username) on public.profiles to anon;
create policy available_names on public.profiles for select to anon using (true);
grant select on public.video_search_view to authenticated;
grant update(viewed_at,user_id,video_id) on public.watch_history to authenticated;
grant insert,delete on public.subscriptions to authenticated;
create policy subscribe on public.subscriptions for all to authenticated using (subscriber_id = auth.uid()) with check (subscriber_id = auth.uid());
grant insert(author_id,title,description,video_url,thumbnail_url,duration),delete on public.videos to authenticated;
create policy publish on public.videos for insert to authenticated with check (author_id = auth.uid());
create policy unpublish on public.videos for delete to authenticated using (author_id = auth.uid());
grant insert on public.video_genres to authenticated;
create policy tag on public.video_genres for insert to authenticated
  with check (exists (select 1 from public.videos where id = video_id and author_id = auth.uid()));

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values
  ('avatar','avatar',true,5242880,array['image/jpeg','image/webp','image/png','image/gif']),
  ('thumbnails','thumbnails',true,5242880,array['image/jpeg','image/webp','image/png','image/gif']),
  ('videos','videos',true,52428800,array['video/mp4','video/webm','video/quicktime']);
create policy upload_media on storage.objects for insert to authenticated with check (
  bucket_id in ('videos','thumbnails') and (storage.foldername(name))[1] = auth.uid()::text
);
create policy read_media on storage.objects for select to authenticated using (bucket_id in ('videos','thumbnails','avatar'));
