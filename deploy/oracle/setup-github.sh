#!/usr/bin/env bash
# Run as ubuntu from the SSH setup directory after explicit administrator authorization.
set -euo pipefail
source_dir=$(cd -- "$(dirname -- "$0")" && pwd)
public_key=${1:-$source_dir/deploy_key.pub}
ssh-keygen -l -f "$public_key" >/dev/null
bash -n "$source_dir/github-deploy.sh"
bash -n "$source_dir/github-gateway.sh"
bash -n "$source_dir/backup.sh"
python3 -m py_compile "$source_dir/validate-release.py"
if ! id lacdeploy >/dev/null 2>&1; then
  sudo -n useradd --system --user-group --home-dir /var/lib/lacdeploy --shell /bin/bash --no-create-home lacdeploy
fi
sudo -n usermod -a -G lacndc lacdeploy
sudo -n install -d -o root -g root -m 0755 /var/lib/lacdeploy /var/lib/lacdeploy/.ssh
sudo -n install -d -o lacdeploy -g lacdeploy -m 0700 /var/cache/lacdeploy /var/lib/lacdeploy/.cache /var/lib/lacdeploy/.npm
sudo -n install -d -o root -g root -m 0755 /usr/local/lib/lac-ndc
sudo -n install -o root -g root -m 0755 "$source_dir/github-gateway.sh" /usr/local/sbin/lac-ndc-github-gateway
sudo -n install -o root -g root -m 0755 "$source_dir/github-deploy.sh" /usr/local/sbin/lac-ndc-github-deploy
sudo -n install -o root -g root -m 0644 "$source_dir/validate-release.py" /usr/local/lib/lac-ndc/validate-release.py
sudo -n cp -an /usr/local/sbin/lac-ndc-backup "$source_dir/backup-before-github.sh"
sudo -n install -o root -g root -m 0750 "$source_dir/backup.sh" /usr/local/sbin/lac-ndc-backup
printf 'restrict,command="/usr/local/sbin/lac-ndc-github-gateway" %s\n' "$(cat "$public_key")" > "$source_dir/authorized_keys"
sudo -n install -o root -g root -m 0644 "$source_dir/authorized_keys" /var/lib/lacdeploy/.ssh/authorized_keys
cat > "$source_dir/lac-github-sudoers" <<'SUDOERS'
lacdeploy ALL=(root) NOPASSWD: /usr/local/sbin/lac-ndc-backup "", /usr/bin/systemctl restart lac-ndc.service
SUDOERS
sudo -n visudo -cf "$source_dir/lac-github-sudoers"
sudo -n install -o root -g root -m 0440 "$source_dir/lac-github-sudoers" /etc/sudoers.d/lac-github
sudo -n chown lacdeploy:lacndc /opt/lac-ndc /opt/lac-ndc/releases
sudo -n chmod 0755 /opt/lac-ndc /opt/lac-ndc/releases
sudo -n sshd -t
sudo -n -u lacdeploy test -r /etc/lac-ndc/backend.env
sudo -n -u lacdeploy sudo -n -l
systemctl is-active lac-ndc.service ramon-araya.service
printf 'Restricted deployment account configured.\n'
