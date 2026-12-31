import json
import re
import unittest
from pathlib import Path

from starlette.testclient import TestClient

from app import app

ROOT = Path(__file__).resolve().parent.parent


class InstallableAppTest(unittest.TestCase):
    def test_pages_link_a_manifest_whose_icons_load(self):
        with TestClient(app) as client:
            for path in ("/desktop", "/mobile", "/mobile/staff"):
                self.assertIn('rel="manifest"', client.get(path).text, path)
            for icon in client.get("/static/manifest.webmanifest").json()["icons"]:
                self.assertEqual(client.get(icon["src"]).status_code, 200)

    def test_asset_links_match_the_android_app(self):
        with TestClient(app) as client:
            target = client.get("/.well-known/assetlinks.json").json()[0]["target"]
        gradle = (ROOT / "android/app/build.gradle").read_text(encoding="utf-8")
        self.assertEqual(target["package_name"], re.search(r"applicationId '(.+)'", gradle)[1])
        self.assertRegex(target["sha256_cert_fingerprints"][0], r"^([0-9A-F]{2}:){31}[0-9A-F]{2}$")
