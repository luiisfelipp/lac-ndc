#!/usr/bin/env bash
set -Eeuo pipefail
export PATH=/usr/local/bin:/usr/bin:/bin
export NODE_OPTIONS=--max-old-space-size=192
export UV_THREADPOOL_SIZE=1
export npm_config_cache=/var/cache/lacdeploy/npm
umask 022
sha=${1:-}
[[ $sha =~ ^[a-f0-9]{40}$ ]] || exit 64
base=/opt/lac-ndc
exec 9>/var/cache/lacdeploy/deploy.lock
flock -w 30 9 || { echo 'Another LAC deployment is running.' >&2; exit 75; }
incoming=$(mktemp /var/cache/lacdeploy/release.XXXXXXXX.tar.gz)
previous=$(readlink -f "$base/current")
switched=false
cleanup() { rm -f -- "$incoming" "$base/.current-$$"; }
trap cleanup EXIT
rollback() {
  code=$1
  trap - ERR
  if $switched && [[ -d $previous ]]; then
    ln -s "$previous" "$base/.current-$$"
    mv -Tf "$base/.current-$$" "$base/current"
    sudo -n systemctl restart lac-ndc.service
    echo 'Restored the previous code. Database migrations were NOT reverted; the pre-deployment backup is available.' >&2
  fi
  exit "$code"
}
trap 'rollback "$?"' ERR
# The input is bounded even if the SSH caller sends an oversized archive.
head -c 20971521 > "$incoming"
[[ $(stat -c %s "$incoming") -le 20971520 ]] || { echo 'Release exceeds 20 MiB.' >&2; exit 65; }
python3 /usr/local/lib/lac-ndc/validate-release.py "$incoming" "$sha"
release="$base/releases/$sha-$(date -u +%Y%m%dT%H%M%SZ)"
mkdir "$release"
tar --no-same-owner --no-same-permissions -xzf "$incoming" -C "$release"
cd "$release"
npm ci --workspace backend --include-workspace-root --include=dev --no-audit --no-fund
node --env-file=/etc/lac-ndc/backend.env node_modules/prisma/build/index.js generate --schema=backend/prisma/schema.prisma
sudo -n /usr/local/sbin/lac-ndc-backup
node --env-file=/etc/lac-ndc/backend.env node_modules/prisma/build/index.js migrate deploy --schema=backend/prisma/schema.prisma
npm prune --omit=dev --workspace backend --include-workspace-root --no-audit --no-fund
node --check backend/dist/main.js
ln -s "$release" "$base/.current-$$"
mv -Tf "$base/.current-$$" "$base/current"
switched=true
sudo -n systemctl restart lac-ndc.service
ready=false
for i in $(seq 1 45); do
  status=$(curl --max-time 3 -s -o /dev/null -w '%{http_code}' http://127.0.0.1:3100/api/users/me || true)
  if [[ $status == 401 ]]; then ready=true; break; fi
  sleep 1
done
$ready || { echo 'LAC did not become ready.' >&2; false; }
curl --resolve lac-ctbt.com:443:127.0.0.1 --max-time 15 --fail --silent --show-error --output /dev/null https://lac-ctbt.com/login
# The release is healthy. Retention errors must not replace healthy code.
switched=false
python3 /usr/local/lib/lac-ndc/validate-release.py --prune "$release" "$previous" || echo 'Could not prune old releases.' >&2
printf 'Deployed commit %s to https://lac-ctbt.com\n' "$sha"
