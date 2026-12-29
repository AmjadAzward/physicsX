#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
export NEXT_PUBLIC_API_URL="${NEXT_PUBLIC_API_URL-http://127.0.0.1:8000}"
(
  cd backend
  exec ../.venv/bin/python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --ws-max-size 131072 --ws-max-queue 2
) &
api=$!
trap 'kill "$api" 2>/dev/null || true' EXIT INT TERM
cd frontend
npm run dev -- --webpack --hostname 127.0.0.1
