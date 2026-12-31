#!/usr/bin/env bash
# Check that a deployed site is up and running the expected commit.
#   bash scripts/check.sh qa|production|<url> [commit]
set -euo pipefail
case "$1" in
  qa) site=https://qa-nps.weekendwanderings.com ;;
  production) site=https://nps.weekendwanderings.com ;;
  *) site=$1 ;;
esac
get() { curl -fsS --max-time 20 "$site$1"; }
passes() {
  [[ -z "${2:-}" || "$(get "/version.txt?$RANDOM")" == "$2" ]] &&
  get / | grep 'id="quiz"' >/dev/null &&
  get /about | grep 'Find your next' >/dev/null &&
  get /guide.js | grep 'Yellowstone|yell' >/dev/null &&
  get /app.js | grep 'const TREE' >/dev/null &&
  get /api/me | grep '"name":null' >/dev/null
}
for try in {1..12}; do
  if passes "$@"; then echo "$site is up${2:+ on $2}"; exit 0; fi
  echo "Not ready yet (try $try of 12)"; sleep "${WAIT:-10}"
done
echo "$site did not pass its checks"; exit 1
