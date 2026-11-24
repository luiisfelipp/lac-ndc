#!/usr/bin/env bash
set -euo pipefail
umask 077
exec 9>/run/lock/lac-ndc-backup.lock
flock -w 120 9
backup_dir=/var/backups/lac-ndc
install -d -m 0700 "$backup_dir"
file="$backup_dir/lac-ndc-$(date -u +%Y%m%dT%H%M%SZ).dump"
runuser -u postgres -- pg_dump --format=custom lac_ndc > "$file.tmp"
pg_restore --list "$file.tmp" > /dev/null
mv "$file.tmp" "$file"
find "$backup_dir" -maxdepth 1 -type f -name 'lac-ndc-*.dump' -mtime +6 -delete
printf 'Backup verified: %s\n' "$file"
