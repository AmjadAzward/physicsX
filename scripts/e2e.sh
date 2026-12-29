#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
export PX_TEST_API=http://127.0.0.1:8140
if test -f mojo-engine/build/libphysicsx.so; then export PX_TEST_MOJO=1; fi
dir=$(mktemp -d)
export PHYSICSX_DB="sqlite:///$dir/test.sqlite"
export PHYSICSX_ORIGINS=http://localhost:3130
(
  cd backend
  exec ../.venv/bin/python -m uvicorn app.main:app --host 127.0.0.1 --port 8140 --ws-max-size 131072 --ws-max-queue 2
) &
api=$!
trap 'kill "$api" 2>/dev/null || true; rm -rf "$dir"' EXIT INT TERM
cd frontend
npm run e2e
