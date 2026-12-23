import json
import unittest
import tempfile
from pathlib import Path
from test_build_repo import make_deb, build_repo


class InviteBuildTests(unittest.TestCase):
    def setup_repo(self, root):
        (root / 'debs').mkdir()
        (root / 'site').mkdir()
        (root / 'site' / 'index.html').write_text('site')
        make_deb(root / 'debs' / 'free.deb', 'Package: com.banana.free\nVersion: 1\nArchitecture: iphoneos-arm64\nDescription: Free\nDepends: firmware (>= 16)\n')
        rows=[]
        for arch in ('iphoneos-arm64', 'iphoneos-arm64e'):
            rows.append({'control': f'Package: com.banana.invite\nVersion: 2\nArchitecture: {arch}\nDescription: Invite\nTag: role::enduser\n', 'size': 100, 'hashes': {k:'a'*n for k,n in [('MD5sum',32),('SHA1',40),('SHA256',64),('SHA512',128)]}})
        (root / 'restricted-manifest.json').write_text(json.dumps(rows))
        (root / 'invite-downloads.json').write_text(json.dumps({'enabled':True,'provider':'https://invite.example/','packages':['com.banana.invite'],'manifest':'restricted-manifest.json'}))

    def test_restricted_metadata_only_and_free_package_preserved(self):
        with tempfile.TemporaryDirectory() as directory:
            root=Path(directory); self.setup_repo(root)
            self.assertEqual(build_repo.build(root,root/'public'),3)
            packages=(root/'public'/'Packages').read_text()
            self.assertEqual(packages.count('cydia::commercial'),2)
            self.assertIn('Tag: role::enduser, cydia::commercial',packages)
            self.assertIn('Filename: debs/free.deb',packages)
            self.assertIn('Depends: firmware (>= 16)',packages)
            self.assertEqual(list((root/'public'/'debs').iterdir()),[root/'public'/'debs'/'free.deb'])
            self.assertEqual((root/'public'/'payment_endpoint').read_text(),'https://invite.example/\n')

    def test_disabled_has_original_behavior(self):
        with tempfile.TemporaryDirectory() as directory:
            root=Path(directory); self.setup_repo(root)
            (root/'invite-downloads.json').write_text('{"enabled":false}')
            self.assertEqual(build_repo.build(root,root/'public'),1)
            self.assertFalse((root/'public'/'payment_endpoint').exists())
            self.assertNotIn('commercial',(root/'public'/'Packages').read_text())

    def test_public_restricted_file_rejected(self):
        with tempfile.TemporaryDirectory() as directory:
            root=Path(directory); self.setup_repo(root)
            make_deb(root/'debs'/'misleading-name.deb','Package: com.banana.invite\nVersion: 1\nArchitecture: iphoneos-arm64\nDescription: old publicly released bytes\n')
            with self.assertRaisesRegex(ValueError,'restricted package in public'):
                build_repo.build(root,root/'public')

    def test_duplicate_identity_rejected(self):
        with tempfile.TemporaryDirectory() as directory:
            root=Path(directory); self.setup_repo(root)
            rows=json.loads((root/'restricted-manifest.json').read_text()); rows.append(rows[0]); (root/'restricted-manifest.json').write_text(json.dumps(rows))
            with self.assertRaisesRegex(ValueError,'duplicate private'):
                build_repo.build(root,root/'public')
