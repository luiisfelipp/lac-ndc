#!/usr/bin/env bash
set -euo pipefail
export PATH=/usr/local/bin:/usr/bin:/bin
if [[ ${SSH_ORIGINAL_COMMAND:-} =~ ^deploy\ ([a-f0-9]{40})$ ]]; then
  exec /usr/local/sbin/lac-ndc-github-deploy "${BASH_REMATCH[1]}"
fi
if [[ ${SSH_ORIGINAL_COMMAND:-} == status ]]; then
  readlink -f /opt/lac-ndc/current
  systemctl is-active lac-ndc.service
  exit 0
fi
echo 'Only deploy <commit SHA> and status are allowed.' >&2
exit 64
