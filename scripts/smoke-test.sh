#!/usr/bin/env bash
set -euo pipefail

API_URL="${API_URL:-http://localhost:3000}"
WEB_URL="${WEB_URL:-http://localhost:8080}"

retry() {
  local url="$1"
  for _ in $(seq 1 30); do
    if curl --fail --silent --show-error "$url" >/dev/null; then return 0; fi
    sleep 2
  done
  echo "Timed out waiting for ${url}" >&2
  return 1
}

retry "${API_URL}/api/health/readiness"
retry "${WEB_URL}/"
retry "${WEB_URL}/api/health/readiness"

payload='{"title":"Container smoke test","description":"Temporary record"}'
created="$(curl --fail --silent --show-error -H 'Content-Type: application/json' -d "$payload" "${API_URL}/api/examples")"
id="$(printf '%s' "$created" | node -e "process.stdin.on('data', d => process.stdout.write(JSON.parse(d).id))")"
curl --fail --silent --show-error "${API_URL}/api/examples/${id}" >/dev/null
curl --fail --silent --show-error -X DELETE "${API_URL}/api/examples/${id}" >/dev/null
echo "Smoke test passed: web, API readiness, and CRUD are operational."
