#!/usr/bin/env bash
# Start the loopback-only Supabase stack and launch the game against its local database.
set -euo pipefail
cd "$(dirname "$0")/.."
export SUPABASE_TELEMETRY_DISABLED=1
# This launcher must never migrate or start against an inherited hosted DB.
unset PYROBOTS_DATABASE_URL PYROBOTS_MIGRATION_URL PYROBOTS_DATA PYROBOTS_REPLAY_DIR PYROBOTS_PUBLIC_URL
export PYROBOTS_PORT=8794
export NODE_ENV=development PYROBOTS_ENV=development
export DOCKER_HOST=unix:///var/run/docker.sock
unset DOCKER_CONTEXT
docker info >/dev/null
cli=./node_modules/.bin/supabase
"$cli" config validate --resolve-env
network=py-robots-local
if ! docker network inspect "$network" >/dev/null 2>&1; then
    docker network create --driver bridge --opt com.docker.network.bridge.host_binding_ipv4=127.0.0.1 "$network" >/dev/null
fi
binding=$(docker network inspect --format '{{ index .Options "com.docker.network.bridge.host_binding_ipv4" }}' "$network")
[[ $binding == 127.0.0.1 ]] || { echo "Local Docker network must use loopback." >&2; exit 1; }
echo "Starting local Supabase. The first run downloads container images."
"$cli" start --network-id "$network" >/dev/null
node db/migrate.cjs local
exec node dev/supabase-server.cjs
