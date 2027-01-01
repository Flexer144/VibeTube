-- Deploy before the new Edge Function. Serialize reservations per account.
create or replace function public.reserve_ai_request(requester uuid)
returns text language plpgsql security invoker set search_path = '' as $$
declare
  minute_count integer;
  day_count integer;
  stamp timestamptz;
begin
  perform pg_advisory_xact_lock(hashtextextended(requester::text, 0));
  stamp := clock_timestamp();
  delete from public.ai_requests where user_id = requester and created_at < stamp - interval '24 hours';
  select count(*) filter (where created_at >= stamp - interval '1 minute'), count(*)
    into minute_count, day_count from public.ai_requests where user_id = requester;
  if minute_count >= 5 then return 'minute'; end if;
  if day_count >= 100 then return 'day'; end if;
  insert into public.ai_requests(user_id, created_at) values (requester, stamp);
  return 'ok';
end;
$$;
revoke all on function public.reserve_ai_request(uuid) from public, anon, authenticated;
grant execute on function public.reserve_ai_request(uuid) to service_role;
grant select, insert, delete on public.ai_requests to service_role;
