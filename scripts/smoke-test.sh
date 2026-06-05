#!/usr/bin/env bash
set -euo pipefail

base_url="${1:-http://127.0.0.1:8000}"

curl --fail --silent "${base_url}/" >/dev/null
curl --fail --silent "${base_url}/api/example" >/dev/null

echo "Smoke test passed for ${base_url}"
