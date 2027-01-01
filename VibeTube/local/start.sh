#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
dir=.local-stack
mkdir -p "$dir/supabase/migrations"
sed -e 's/^project_id = .*/project_id = "vibetube-local"/' \
    -e 's|127.0.0.1:3000|localhost:5173|g' supabase/config.toml > "$dir/supabase/config.toml"
cp local/baseline.sql "$dir/supabase/migrations/20260101000000_local.sql"
cp supabase/migrations/*.sql "$dir/supabase/migrations/"
cp local/pending/*.sql "$dir/supabase/migrations/"
cp local/grants.sql "$dir/supabase/migrations/20261026120100_local_grants.sql"
cp -R supabase/functions "$dir/supabase/"
touch "$dir/supabase/seed.sql"
exec node_modules/.bin/supabase start -x studio,postgres-meta,logflare,vector,supavisor,imgproxy,edge-runtime,mailpit --workdir "$dir"
