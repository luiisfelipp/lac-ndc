import importlib.util
import io
from pathlib import Path
import tarfile
import tempfile
import unittest

spec = importlib.util.spec_from_file_location('release', Path(__file__).resolve().parents[1] / 'validate-release.py')
release = importlib.util.module_from_spec(spec)
spec.loader.exec_module(release)
SHA = 'a' * 40

class ReleaseValidation(unittest.TestCase):
    def archive(self, extra=None, manifest=SHA, missing=None):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        path = Path(tmp.name) / 'release.tar.gz'
        with tarfile.open(path, 'w:gz') as tar:
            for name in sorted(release.REQUIRED - set(missing or [])):
                payload = (manifest if name == 'RELEASE_SHA' else '{}').encode()
                info = tarfile.TarInfo(name)
                info.size = len(payload)
                tar.addfile(info, io.BytesIO(payload))
            if extra:
                tar.addfile(extra)
        return path

    def test_complete_release(self):
        release.validate(self.archive(), SHA)

    def test_rejects_path_traversal(self):
        with self.assertRaises(ValueError):
            release.validate(self.archive(tarfile.TarInfo('../backend.env')), SHA)

    def test_rejects_symlinks(self):
        link = tarfile.TarInfo('backend/dist/link')
        link.type = tarfile.SYMTYPE
        link.linkname = '/etc/lac-ndc/backend.env'
        with self.assertRaises(ValueError):
            release.validate(self.archive(link), SHA)

    def test_rejects_private_files(self):
        with self.assertRaises(ValueError):
            release.validate(self.archive(tarfile.TarInfo('backend/dist/.env')), SHA)

    def test_rejects_wrong_commit(self):
        with self.assertRaises(ValueError):
            release.validate(self.archive(manifest='b' * 40), SHA)

    def test_rejects_incomplete_release(self):
        with self.assertRaises(ValueError):
            release.validate(self.archive(missing=['backend/dist/main.js']), SHA)

if __name__ == '__main__':
    unittest.main()
