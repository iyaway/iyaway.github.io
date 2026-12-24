import json
import re
import unittest
from html.parser import HTMLParser
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
INVITES = ['https://qm.qq.com/q/A3XCsS5Vqo', 'https://qm.qq.com/q/Wyjsv0p84g',
           'https://discord.gg/vzWgenGeX6']


class CommunityTests(unittest.TestCase):
    def test_source_home_and_community_detail_use_same_banner(self):
        featured = json.loads((ROOT / 'site/sileo-featured.json').read_text())
        depiction = json.loads((ROOT / 'site/community/sileo.json').read_text())
        banner = next(b for b in featured['banners'] if b.get('package') == 'iya.banana.community')
        self.assertEqual(banner['url'], depiction['headerImage'])
        self.assertTrue((ROOT / 'site' / banner['url'].removeprefix('https://iyaway.github.io/')).is_file())

    def test_native_chinese_and_english_keep_same_official_invites(self):
        depiction = json.loads((ROOT / 'site/community/sileo.json').read_text())
        self.assertEqual([t['tabname'] for t in depiction['tabs']], ['中文', 'English'])
        for tab in depiction['tabs']:
            buttons = [v for v in tab['views'] if v['class'] == 'DepictionTableButtonView']
            self.assertEqual([b['action'] for b in buttons[:3]], INVITES)
            self.assertTrue(all(b['openExternal'] for b in buttons))
        english = json.dumps(depiction['tabs'][1], ensure_ascii=False)
        self.assertIsNone(re.search(r'[\u4e00-\u9fff]', english))

    def test_web_keeps_invites_copy_controls_and_both_language_options(self):
        class Elements(HTMLParser):
            def __init__(self):
                super().__init__()
                self.attributes = []

            def handle_starttag(self, tag, attrs):
                self.attributes.append(dict(attrs))

        page = Elements()
        page.feed((ROOT / 'site/community/index.html').read_text())
        self.assertTrue(set(INVITES) <= {a.get('href') for a in page.attributes})
        self.assertEqual({a['data-copy'] for a in page.attributes if 'data-copy' in a}, {'1126594257', '1140458343'})
        self.assertEqual({a['data-language-button'] for a in page.attributes if 'data-language-button' in a}, {'zh-Hans', 'en'})
