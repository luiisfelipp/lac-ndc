#!/usr/bin/env python3
"""Validate the release archive before extracting it as the deployment account."""
import re
import shutil
import sys
import tarfile
from pathlib import Path, PurePosixPath

REQUIRED = {
    'RELEASE_SHA', 'package.json', 'package-lock.json', '.npmrc',
    'backend/package.json', 'backend/dist/main.js',
    'backend/prisma/schema.prisma', 'backend/prisma/migrations/migration_lock.toml',
    'frontend/package.json', 'frontend/dist/lac/browser/index.html',
}
PREFIXES = ('backend/dist/', 'backend/prisma/migrations/', 'frontend/dist/lac/browser/')
DIRECTORIES = {'backend/dist', 'backend/prisma/migrations', 'frontend/dist/lac/browser'}

def validate(archive, sha):
    if not re.fullmatch(r'[a-f0-9]{40}', sha):
        raise ValueError('Invalid commit SHA')
    seen = set()
    size = 0
    with tarfile.open(archive, 'r:gz') as tar:
        for member in tar:
            name = member.name.rstrip('/')
            parts = PurePosixPath(name).parts
            if not parts or name.startswith('/') or '..' in parts or '\\' in name:
                raise ValueError('Unsafe archive path')
            if name in seen or not (member.isfile() or member.isdir()):
                raise ValueError('Duplicate, link or special archive entry')
            if name not in REQUIRED and name not in DIRECTORIES and not name.startswith(PREFIXES):
                raise ValueError('Unexpected archive entry: ' + name)
            if any(part.startswith('.') for part in parts) and name != '.npmrc':
                raise ValueError('Hidden files are not release assets')
            seen.add(name)
            size += member.size
            if len(seen) > 3000 or size > 50 * 1024 * 1024:
                raise ValueError('Archive contents exceed deployment limits')
        if not REQUIRED.issubset(seen):
            raise ValueError('Release is missing required files')
        manifest = tar.getmember('RELEASE_SHA')
        if manifest.size > 100 or tar.extractfile(manifest).read().decode().strip() != sha:
            raise ValueError('Archive does not match the requested commit')
    print('Release archive and commit verified.')

def prune(active, previous):
    root = Path('/opt/lac-ndc/releases').resolve()
    protected = {Path(active).resolve(), Path(previous).resolve()}
    candidates = sorted((p for p in root.iterdir()
        if re.fullmatch(r'[a-f0-9]{40}-\d{8}T\d{6}Z', p.name)
        and not p.is_symlink() and p.is_dir() and (p / 'RELEASE_SHA').is_file()),
        key=lambda p: p.stat().st_mtime, reverse=True)
    for entry in candidates[5:]:
        resolved = entry.resolve()
        if resolved.parent != root or resolved in protected:
            continue
        shutil.rmtree(resolved)

if __name__ == '__main__':
    if len(sys.argv) == 4 and sys.argv[1] == '--prune':
        prune(sys.argv[2], sys.argv[3])
    elif len(sys.argv) == 3:
        validate(sys.argv[1], sys.argv[2])
    else:
        raise SystemExit('Usage: validate-release.py ARCHIVE COMMIT_SHA')
