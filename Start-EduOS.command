#!/bin/bash
set -eu
cd "$(dirname "$0")"
export PATH="/usr/local/opt/node@22/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"
for port in 4200 5010 5012; do
  if lsof -nP -iTCP:"$port" -sTCP:LISTEN >/dev/null; then
    echo "Port $port is already busy. Check whether EduOS is running before starting another copy."
    exit 1
  fi
done
test -f backend_eduos_copy/.env && test -x ML_EDUOS_COP/.venv/bin/python || { echo 'Local environment missing'; exit 1; }
(cd backend_eduos_copy && exec node login-local.js) &
api=$!
(cd ML_EDUOS_COP && exec .venv/bin/python -m flask --app app run --host 127.0.0.1 --port 5012) &
ml=$!
trap 'kill "$api" "$ml" 2>/dev/null || true' EXIT
cd EduOS-React
npm run dev -- --host 127.0.0.1 --strictPort --open
