#!/bin/sh
# Smoke test pg_dump/pg_restore only on synthetic data inside the CI container.
set -eu
docker exec -i supabase_db_vibetube-local sh -eu <<'SQLTEST'
db=postgres
export PGUSER=postgres
psql -d "$db" -v ON_ERROR_STOP=1 -c "select public.reserve_ai_request(id) from public.profiles limit 1"
pg_dump -Fc -d "$db" -t public.ai_requests -f /tmp/quota.dump
createdb quota_restore_check
# Restore schema and data without the FK to the separate auth schema.
pg_restore --exit-on-error --no-owner --no-acl --section=pre-data --section=data -d quota_restore_check /tmp/quota.dump
test "$(psql -d quota_restore_check -Atc 'select count(*) from public.ai_requests')" = 1
echo "Disposable quota table backup and isolated restore passed"
SQLTEST
